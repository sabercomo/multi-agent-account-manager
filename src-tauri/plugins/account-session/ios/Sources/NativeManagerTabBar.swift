import UIKit
import WebKit

/// A system tab controller layered over the existing local manager WebView.
/// The webview and Tauri business state never move or get recreated.
final class NativeManagerTabBar: NSObject, WKScriptMessageHandler, UITabBarControllerDelegate {
  private static let handler = "maamNativeTabs"
  private static let allowedTabIds: Set<String> = [
    "messages",
    "contacts",
    "me",
    "notes",
    "prompt-templates",
    "account-groups",
    "proxy-pool",
  ]
  private static let defaultPrimaryIds = ["messages", "contacts", "me"]

  private struct TabSpec: Equatable {
    let id: String
    let title: String
    let symbol: String
    let badge: String?
  }

  private var tabIds: [String] = ["messages", "contacts", "me", "more"]
  private weak var webView: WKWebView?
  private weak var controller: Tabs?
  private weak var overlay: Passthrough?
  private var requestedVisible = false
  private var keyboardVisible = false
  private var notice: ManagerNotice?
  private var noticeInset: CGFloat = 0
  private var noticeAtTop = false
  private var interactivePopProgress: CGFloat?
  private var interactiveSessionActive = false
  private var lastInteractiveProgress: CGFloat = -1
  private var activeVisibilityAnimator: UIViewPropertyAnimator?
  private var visibilityAnimSeq: UInt64 = 0
  private var lastLayout: String?
  private var observers: [NSObjectProtocol] = []

  private final class Tabs: UITabBarController {
    var onLayout: (() -> Void)?
    override func viewDidLayoutSubviews() {
      super.viewDidLayoutSubviews()
      onLayout?()
    }
  }

  private final class Passthrough: UIView {
    weak var tabs: UITabBarController?
    override func hitTest(_ point: CGPoint, with event: UIEvent?) -> UIView? {
      guard let bar = tabs?.tabBar, !bar.isHidden,
            bar.bounds.contains(convert(point, to: bar)) else { return nil }
      return super.hitTest(point, with: event)
    }
  }

  // WKUserContentController retains its handlers; use a weak proxy.
  private final class WeakHandler: NSObject, WKScriptMessageHandler {
    weak var owner: NativeManagerTabBar?
    init(_ owner: NativeManagerTabBar) { self.owner = owner }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
      owner?.userContentController(controller, didReceive: message)
    }
  }

  private static func keyboardAnimationTiming(from userInfo: [AnyHashable: Any]?) -> (durationMs: Int, curve: Int) {
    let rawDuration = (userInfo?[UIResponder.keyboardAnimationDurationUserInfoKey] as? NSNumber)?.doubleValue ?? 0
    let durationMs = max(0, Int((rawDuration * 1000.0).rounded()))
    let curve = (userInfo?[UIResponder.keyboardAnimationCurveUserInfoKey] as? NSNumber)?.intValue ?? 7
    return (durationMs, curve)
  }

  private static func reduceTransparencyScript() -> String {
    let enabled = UIAccessibility.isReduceTransparencyEnabled
    return "document.documentElement.dataset.reduceTransparency = '\(enabled ? "true" : "false")';"
  }

  func attach(_ view: WKWebView) {
    if webView === view { return }
    detach()
    webView = view
    view.scrollView.keyboardDismissMode = .interactive
    view.configuration.userContentController.add(WeakHandler(self), name: Self.handler)
    let reduceTransparencyJs = Self.reduceTransparencyScript()
    view.configuration.userContentController.addUserScript(
      WKUserScript(source: reduceTransparencyJs, injectionTime: .atDocumentStart, forMainFrameOnly: true)
    )
    view.evaluateJavaScript(reduceTransparencyJs, completionHandler: nil)
    let resetScrollOffset = { [weak view] in
      guard let view else { return }
      if view.scrollView.contentOffset != .zero {
        view.scrollView.setContentOffset(.zero, animated: false)
      }
    }
    let center = NotificationCenter.default
    observers.append(center.addObserver(
      forName: UIAccessibility.reduceTransparencyStatusDidChangeNotification,
      object: nil,
      queue: .main
    ) { [weak self] _ in
      guard let view = self?.webView else { return }
      view.evaluateJavaScript(Self.reduceTransparencyScript(), completionHandler: nil)
    })
    for name in [UIResponder.keyboardWillChangeFrameNotification, UIResponder.keyboardDidShowNotification] {
      observers.append(center.addObserver(forName: name, object: nil, queue: .main) { [weak self] note in
        guard let view = self?.webView, let window = view.window,
              let frame = note.userInfo?[UIResponder.keyboardFrameEndUserInfoKey] as? CGRect else { return }
        resetScrollOffset()
        let rect = view.convert(frame, from: window.screen.coordinateSpace)
        let top = rect.maxY >= view.bounds.maxY - 1 && rect.intersects(view.bounds) ? max(0, rect.minY) : 0
        let timing = name == UIResponder.keyboardDidShowNotification
          ? (durationMs: 0, curve: 7)
          : Self.keyboardAnimationTiming(from: note.userInfo)
        view.evaluateJavaScript("window.__maamNativeKeyboardTop?.(\(Int(top.rounded())),\(timing.durationMs),\(timing.curve))")
      })
    }
    observers.append(center.addObserver(forName: UIResponder.keyboardWillShowNotification, object: nil, queue: .main) { [weak self] _ in
      resetScrollOffset()
      DispatchQueue.main.async(execute: resetScrollOffset)
      self?.keyboardVisible = true
      self?.interactivePopProgress = nil
      self?.applyVisibility(animated: false)
    })
    observers.append(center.addObserver(forName: UIResponder.keyboardWillHideNotification, object: nil, queue: .main) { [weak self] note in
      resetScrollOffset()
      self?.keyboardVisible = false
      let timing = Self.keyboardAnimationTiming(from: note.userInfo)
      self?.webView?.evaluateJavaScript("window.__maamNativeKeyboardTop?.(0,\(timing.durationMs),\(timing.curve))")
      self?.applyVisibility(animated: false)
    })
  }

  deinit { detach() }

  private func detach() {
    activeVisibilityAnimator?.stopAnimation(true)
    activeVisibilityAnimator = nil
    webView?.configuration.userContentController.removeScriptMessageHandler(forName: Self.handler)
    observers.forEach { NotificationCenter.default.removeObserver($0) }
    observers.removeAll()
    controller?.willMove(toParent: nil)
    controller?.view.removeFromSuperview()
    controller?.removeFromParent()
    notice?.removeFromSuperview()
    notice = nil
    noticeInset = 0
    noticeAtTop = false
    overlay?.removeFromSuperview()
    controller = nil
    overlay = nil
    lastLayout = nil
    requestedVisible = false
    keyboardVisible = false
    interactivePopProgress = nil
    interactiveSessionActive = false
    lastInteractiveProgress = -1
  }

  private static func defaultSymbol(for id: String) -> String {
    switch id {
    case "messages": return "message"
    case "contacts": return "person.crop.circle"
    case "me": return "gearshape"
    case "notes": return "doc.text"
    case "prompt-templates": return "sparkles"
    case "account-groups": return "folder"
    case "proxy-pool": return "globe"
    case "more": return "ellipsis"
    default: return "circle"
    }
  }

  private static func defaultTitle(for id: String, english: Bool) -> String {
    switch id {
    case "messages": return english ? "Messages" : "消息"
    case "contacts": return english ? "Contacts" : "联系人"
    case "me": return english ? "Settings" : "设置"
    case "notes": return english ? "Notes" : "笔记"
    case "prompt-templates": return english ? "Templates" : "模板"
    case "account-groups": return english ? "Groups" : "分组"
    case "proxy-pool": return english ? "Proxies" : "代理池"
    case "more": return english ? "More" : "更多"
    default: return id
    }
  }

  private static func makeViewController(for spec: TabSpec, tag: Int) -> UIViewController {
    let page = UIViewController()
    page.view.backgroundColor = .clear
    let image = UIImage(systemName: spec.symbol) ?? UIImage(systemName: defaultSymbol(for: spec.id))
    let item = UITabBarItem(title: spec.title, image: image, tag: tag)
    item.badgeValue = spec.badge
    page.tabBarItem = item
    return page
  }

  private func parseSpecs(from state: [String: Any], english: Bool) -> [TabSpec] {
    let unread = max(0, min(9999, state["unread"] as? Int ?? 0))
    let unreadBadge: String? = unread > 0
      ? (unread > 99 ? "99+" : String(unread))
      : ((state["authWarning"] as? Bool ?? false) ? "!" : nil)
    let updateBadge: String? = (state["hasUpdate"] as? Bool ?? false) ? "•" : nil

    var primarySpecs: [TabSpec] = []
    var seen = Set<String>()
    if let rawTabs = state["tabs"] as? [[String: Any]], !rawTabs.isEmpty {
      for raw in rawTabs {
        guard let id = raw["id"] as? String,
              Self.allowedTabIds.contains(id),
              !seen.contains(id) else { continue }
        seen.insert(id)
        let title = (raw["title"] as? String)?.trimmingCharacters(in: .whitespacesAndNewlines)
        let resolvedTitle = (title?.isEmpty == false ? title! : Self.defaultTitle(for: id, english: english))
        let rawBadge = raw["badge"] as? String
        let badge: String?
        if let rawBadge, !rawBadge.isEmpty {
          badge = String(rawBadge.prefix(4))
        } else if id == "messages" {
          badge = unreadBadge
        } else if id == "me" {
          badge = updateBadge
        } else {
          badge = nil
        }
        primarySpecs.append(TabSpec(
          id: id,
          title: resolvedTitle,
          symbol: Self.defaultSymbol(for: id),
          badge: badge
        ))
        if primarySpecs.count >= 4 { break }
      }
    }

    if primarySpecs.isEmpty {
      primarySpecs = Self.defaultPrimaryIds.map { id in
        TabSpec(
          id: id,
          title: Self.defaultTitle(for: id, english: english),
          symbol: Self.defaultSymbol(for: id),
          badge: id == "messages" ? unreadBadge : (id == "me" ? updateBadge : nil)
        )
      }
    }

    let moreTitleRaw = (state["moreTitle"] as? String)?.trimmingCharacters(in: .whitespacesAndNewlines)
    let moreTitle = (moreTitleRaw?.isEmpty == false ? moreTitleRaw! : Self.defaultTitle(for: "more", english: english))
    primarySpecs.append(TabSpec(
      id: "more",
      title: moreTitle,
      symbol: Self.defaultSymbol(for: "more"),
      badge: nil
    ))
    return primarySpecs
  }

  private func install(specs: [TabSpec], selectedIndex: Int, dark: Bool) -> Tabs? {
    if let controller { return controller }
    guard let webView, let container = webView.superview else { return nil }
    var responder: UIResponder? = container
    var parent: UIViewController?
    while let item = responder {
      if let vc = item as? UIViewController { parent = vc; break }
      responder = item.next
    }
    guard let parent else { return nil }
    let tabs = Tabs()
    // On iOS 26 the uncustomized system UITabBarController uses Liquid Glass.
    // Older systems supply their own native tab appearance.
    tabs.delegate = self
    if #available(iOS 17.0, *) {
      tabs.traitOverrides.horizontalSizeClass = .compact
    }
    tabs.overrideUserInterfaceStyle = dark ? .dark : .light
    tabIds = specs.map(\.id)
    tabs.viewControllers = specs.enumerated().map { index, spec in
      Self.makeViewController(for: spec, tag: index)
    }
    tabs.selectedIndex = max(0, min(selectedIndex, max(0, specs.count - 1)))
    tabs.view.backgroundColor = .clear
    let layer = Passthrough()
    layer.tabs = tabs
    layer.backgroundColor = .clear
    layer.translatesAutoresizingMaskIntoConstraints = false
    layer.isHidden = true
    parent.addChild(tabs)
    container.addSubview(layer)
    NSLayoutConstraint.activate([
      layer.topAnchor.constraint(equalTo: container.topAnchor),
      layer.bottomAnchor.constraint(equalTo: container.bottomAnchor),
      layer.leadingAnchor.constraint(equalTo: container.leadingAnchor),
      layer.trailingAnchor.constraint(equalTo: container.trailingAnchor)
    ])
    layer.addSubview(tabs.view)
    tabs.view.translatesAutoresizingMaskIntoConstraints = false
    NSLayoutConstraint.activate([
      tabs.view.topAnchor.constraint(equalTo: layer.topAnchor),
      tabs.view.bottomAnchor.constraint(equalTo: layer.bottomAnchor),
      tabs.view.leadingAnchor.constraint(equalTo: layer.leadingAnchor),
      tabs.view.trailingAnchor.constraint(equalTo: layer.trailingAnchor)
    ])
    tabs.didMove(toParent: parent)
    tabs.onLayout = { [weak self] in self?.reportLayout() }
    self.controller = tabs
    self.overlay = layer
    return tabs
  }

  private func isLocalManager(_ message: WKScriptMessage) -> Bool {
    guard message.frameInfo.isMainFrame, message.webView === webView else { return false }
    let origin = message.frameInfo.securityOrigin
    return (origin.protocol == "tauri" && origin.host == "localhost") ||
      (["http", "https"].contains(origin.protocol) && origin.host == "tauri.localhost")
  }

  private func triggerHaptic(_ style: String) {
    switch style {
    case "selection":
      let gen = UISelectionFeedbackGenerator()
      gen.prepare()
      gen.selectionChanged()
    case "medium":
      let gen = UIImpactFeedbackGenerator(style: .medium)
      gen.prepare()
      gen.impactOccurred()
    default:
      let gen = UIImpactFeedbackGenerator(style: .light)
      gen.prepare()
      gen.impactOccurred()
    }
  }

  private func stopVisibilityAnimator(preservePresentation: Bool = false) {
    guard let animator = activeVisibilityAnimator else { return }
    let tabBar = controller?.tabBar
    let liveTransform = preservePresentation ? tabBar?.layer.presentation()?.affineTransform() : nil
    let liveAlpha = preservePresentation ? tabBar?.layer.presentation()?.opacity : nil
    activeVisibilityAnimator = nil
    animator.stopAnimation(true)
    if let tabBar {
      if let liveTransform { tabBar.transform = liveTransform }
      if let liveAlpha { tabBar.alpha = CGFloat(liveAlpha) }
    }
  }

  private func applyInteractivePopProgress(_ rawProgress: CGFloat?) {
    guard let overlay, let tabs = controller else { return }
    if keyboardVisible {
      interactivePopProgress = nil
      interactiveSessionActive = false
      lastInteractiveProgress = -1
      return
    }
    guard let rawProgress else {
      let hadInteractive = interactivePopProgress != nil || interactiveSessionActive
      interactivePopProgress = nil
      interactiveSessionActive = false
      lastInteractiveProgress = -1
      stopVisibilityAnimator()
      overlay.layer.mask = nil
      CATransaction.begin()
      CATransaction.setDisableActions(true)
      tabs.tabBar.layer.setAffineTransform(.identity)
      tabs.tabBar.layer.opacity = 1
      CATransaction.commit()
      tabs.tabBar.transform = .identity
      tabs.tabBar.alpha = 1
      overlay.isUserInteractionEnabled = requestedVisible
      if hadInteractive {
        applyVisibility(animated: false, usePushSlide: false, forceReport: false)
      }
      return
    }
    let p = max(0, min(1, rawProgress))
    if interactiveSessionActive && p > 0.002 && p < 0.998 && abs(p - lastInteractiveProgress) < 0.004 {
      return
    }
    interactivePopProgress = p
    lastInteractiveProgress = p
    if !interactiveSessionActive {
      interactiveSessionActive = true
      visibilityAnimSeq &+= 1
      stopVisibilityAnimator()
      tabs.tabBar.layer.removeAllAnimations()
      overlay.layer.mask = nil
      overlay.clipsToBounds = false
      overlay.isUserInteractionEnabled = false
    }
    if p <= 0.002 && !requestedVisible {
      if !overlay.isHidden {
        overlay.isHidden = true
      }
      CATransaction.begin()
      CATransaction.setDisableActions(true)
      tabs.tabBar.layer.setAffineTransform(.identity)
      tabs.tabBar.layer.opacity = 1
      CATransaction.commit()
      return
    }
    if overlay.isHidden {
      overlay.isHidden = false
      overlay.superview?.bringSubviewToFront(overlay)
      if let notice, !notice.isHidden {
        notice.superview?.bringSubviewToFront(notice)
      }
    }
    let width = max(1, overlay.bounds.width)
    CATransaction.begin()
    CATransaction.setDisableActions(true)
    if AppMotionSettings.isReduced {
      tabs.tabBar.layer.setAffineTransform(.identity)
      tabs.tabBar.layer.opacity = Float(p)
    } else {
      // Pure CALayer affine transform + opacity update avoids UITabBar layoutSubviews churn.
      let dx = -width * (1 - p)
      tabs.tabBar.layer.setAffineTransform(CGAffineTransform(translationX: dx, y: 0))
      tabs.tabBar.layer.opacity = Float(max(0, min(1, 0.35 + 0.65 * p)))
    }
    CATransaction.commit()
  }

  private func resolveAlertPresenter() -> UIViewController? {
    var host = controller?.parent
    if host == nil, let view = webView {
      var responder: UIResponder? = view.superview
      while let item = responder {
        if let vc = item as? UIViewController { host = vc; break }
        responder = item.next
      }
    }
    guard var presenter = host else { return nil }
    while let next = presenter.presentedViewController, !next.isBeingDismissed {
      presenter = next
    }
    return presenter
  }

  private static func jsQuoted(_ raw: String) -> String {
    guard let data = try? JSONSerialization.data(withJSONObject: [raw]),
          let arrayText = String(data: data, encoding: .utf8),
          arrayText.count >= 2 else {
      return "\"\""
    }
    return String(arrayText.dropFirst().dropLast())
  }

  func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
    guard isLocalManager(message), let state = message.body as? [String: Any] else { return }
    if let action = state["action"] as? String {
      if action == "reduceMotion" {
        AppMotionSettings.reduceMotion = state["enabled"] as? Bool ?? false
        return
      }
      if action == "alert", let sequence = state["sequence"] as? Int,
         let title = state["title"] as? String,
         let rawActions = state["actions"] as? [[String: Any]],
         let presenter = resolveAlertPresenter() {
        let body = state["body"] as? String ?? ""
        let isSheet = (state["style"] as? String) == "actionSheet"
        let alert = UIAlertController(
          title: title.isEmpty ? nil : title,
          message: body.isEmpty ? nil : body,
          preferredStyle: isSheet ? .actionSheet : .alert
        )
        let reply: (String) -> Void = { [weak self] actionId in
          let quoted = Self.jsQuoted(actionId)
          self?.webView?.evaluateJavaScript("window.__maamNativeAlertResult?.(\(sequence),\(quoted))")
        }
        for item in rawActions {
          guard let id = item["id"] as? String, let label = item["title"] as? String, !label.isEmpty else { continue }
          let kind = item["style"] as? String ?? "default"
          let actionStyle: UIAlertAction.Style = kind == "destructive" ? .destructive : (kind == "cancel" ? .cancel : .default)
          let uiAction = UIAlertAction(title: label, style: actionStyle) { _ in reply(id) }
          if let enabled = item["enabled"] as? Bool { uiAction.isEnabled = enabled }
          alert.addAction(uiAction)
        }
        if isSheet, let pop = alert.popoverPresentationController {
          pop.sourceView = presenter.view
          pop.sourceRect = CGRect(x: presenter.view.bounds.midX, y: presenter.view.bounds.maxY - 24, width: 1, height: 1)
          pop.permittedArrowDirections = []
        }
        presenter.present(alert, animated: true)
        return
      }
      if action == "announcement", let sequence = state["sequence"] as? Int,
         let title = state["title"] as? String, let body = state["body"] as? String,
         let dismiss = state["dismissTitle"] as? String, let presenter = resolveAlertPresenter() {
        let alert = UIAlertController(title: title, message: body.isEmpty ? nil : body, preferredStyle: .alert)
        let reply: (Bool) -> Void = { [weak self] selected in
          self?.webView?.evaluateJavaScript("window.__maamAlertResult?.(\(sequence),\(selected))")
        }
        let button = state["actionTitle"] as? String ?? ""
        if !button.isEmpty {
          alert.addAction(UIAlertAction(title: button, style: .default) { _ in reply(true) })
        }
        alert.addAction(UIAlertAction(title: dismiss, style: button.isEmpty ? .default : .cancel) { _ in reply(false) })
        presenter.present(alert, animated: true)
        return
      }
      if action == "noticeInset", let inset = state["inset"] as? NSNumber {
        noticeInset = max(0, min(CGFloat(inset.doubleValue), (webView?.bounds.height ?? 0) / 2))
        if let atTop = state["atTop"] as? Bool {
          noticeAtTop = atTop
        }
        reportLayout()
        return
      }
      if action == "notice", let text = state["text"] as? String,
         let sequence = state["sequence"] as? Int, let container = webView?.superview {
        if let atTop = state["atTop"] as? Bool {
          noticeAtTop = atTop
        }
        if text.isEmpty {
          notice?.hide()
        } else {
          if notice == nil { notice = ManagerNotice(container: container) }
          reportLayout()
          notice?.show(text: text, warning: state["warning"] as? Bool ?? false,
                       english: state["english"] as? Bool ?? false,
                       actionTitle: state["actionTitle"] as? String ?? "") { [weak self] selected in
            self?.webView?.evaluateJavaScript("window.__maamDismissNotice?.(\(sequence),\(selected))")
          }
        }
        return
      }
      if action == "popProgress" {
        if let num = state["progress"] as? NSNumber {
          applyInteractivePopProgress(CGFloat(num.doubleValue))
        } else {
          applyInteractivePopProgress(nil)
        }
        return
      }
      if action == "haptic" {
        triggerHaptic(state["style"] as? String ?? "light")
        return
      }
    }
    guard let route = state["route"] as? String,
          let visible = state["visible"] as? Bool else { return }
    if let rm = state["reduceMotion"] as? Bool {
      AppMotionSettings.reduceMotion = rm
    }
    let transition = state["transition"] as? String ?? "push"
    let english = state["english"] as? Bool ?? false
    let dark = state["dark"] as? Bool ?? false
    let specs = parseSpecs(from: state, english: english)
    let nextIds = specs.map(\.id)
    let selectedIndex = nextIds.firstIndex(of: route) ?? 0
    let wasInstalled = controller != nil
    let prevVisible = requestedVisible
    guard let tabs = install(specs: specs, selectedIndex: selectedIndex, dark: dark) else { return }
    requestedVisible = visible

    if tabIds != nextIds {
      tabIds = nextIds
      tabs.viewControllers = specs.enumerated().map { index, spec in
        Self.makeViewController(for: spec, tag: index)
      }
    } else {
      for (index, item) in (tabs.tabBar.items ?? []).enumerated() where index < specs.count {
        let spec = specs[index]
        if item.title != spec.title { item.title = spec.title }
        if item.badgeValue != spec.badge { item.badgeValue = spec.badge }
      }
    }
    let style: UIUserInterfaceStyle = dark ? .dark : .light
    if tabs.overrideUserInterfaceStyle != style { tabs.overrideUserInterfaceStyle = style }
    let clampedIndex = max(0, min(selectedIndex, max(0, nextIds.count - 1)))
    if tabs.selectedIndex != clampedIndex { tabs.selectedIndex = clampedIndex }
    let cameFromInteractive = interactivePopProgress != nil || interactiveSessionActive
    interactivePopProgress = nil
    interactiveSessionActive = false
    lastInteractiveProgress = -1
    if cameFromInteractive {
      CATransaction.begin()
      CATransaction.setDisableActions(true)
      tabs.tabBar.layer.setAffineTransform(.identity)
      tabs.tabBar.layer.opacity = 1
      CATransaction.commit()
    }
    if wasInstalled && !cameFromInteractive && prevVisible == visible {
      reportLayout(force: state["needsAck"] as? Bool == true)
    } else {
      let shouldAnimate = wasInstalled && !keyboardVisible && !cameFromInteractive && transition != "none"
      applyVisibility(animated: shouldAnimate, usePushSlide: transition == "push", forceReport: true)
    }
  }

  private func applyVisibility(animated: Bool = false, usePushSlide: Bool = true, forceReport: Bool = false) {
    guard let overlay, let tabs = controller else { return }
    let shouldShow = requestedVisible && !keyboardVisible
    visibilityAnimSeq &+= 1
    let seq = visibilityAnimSeq
    stopVisibilityAnimator(preservePresentation: animated)
    overlay.layer.mask = nil
    overlay.clipsToBounds = false
    if !animated { tabs.tabBar.layer.removeAllAnimations() }
    overlay.isUserInteractionEnabled = shouldShow

    if !animated {
      overlay.isHidden = !shouldShow
      tabs.tabBar.alpha = 1
      tabs.tabBar.transform = .identity
      if shouldShow {
        overlay.superview?.bringSubviewToFront(overlay)
        if overlay.bounds.isEmpty || tabs.tabBar.bounds.isEmpty {
          overlay.superview?.layoutIfNeeded()
          tabs.view.layoutIfNeeded()
        }
      }
      reportLayout(force: forceReport)
      return
    }

    let reduceMotion = AppMotionSettings.isReduced
    let slide = usePushSlide && !reduceMotion
    let width = max(1, overlay.bounds.width)
    if shouldShow {
      let wasHidden = overlay.isHidden
      overlay.isHidden = false
      overlay.superview?.bringSubviewToFront(overlay)
      if overlay.bounds.isEmpty || tabs.tabBar.bounds.isEmpty {
        overlay.superview?.layoutIfNeeded()
        tabs.view.layoutIfNeeded()
      }
      reportLayout(force: forceReport)
      if slide {
        if !wasHidden && (tabs.tabBar.alpha < 0.99 || tabs.tabBar.transform != .identity) {
          // Continue smoothly from current presentation state
        } else {
          tabs.tabBar.alpha = 0.35
          tabs.tabBar.transform = CGAffineTransform(translationX: -width, y: 0)
        }
        let animator = UIViewPropertyAnimator(
          duration: 0.28,
          controlPoint1: CGPoint(x: 0.32, y: 0.72),
          controlPoint2: CGPoint(x: 0, y: 1)
        )
        animator.isUserInteractionEnabled = true
        animator.addAnimations {
          tabs.tabBar.alpha = 1
          tabs.tabBar.transform = .identity
        }
        animator.addCompletion { [weak self] _ in
          guard let self, self.visibilityAnimSeq == seq else { return }
          self.activeVisibilityAnimator = nil
        }
        activeVisibilityAnimator = animator
        animator.startAnimation()
      } else {
        tabs.tabBar.layer.removeAllAnimations()
        tabs.tabBar.transform = .identity
        if wasHidden || tabs.tabBar.alpha >= 0.99 {
          tabs.tabBar.alpha = 0
        }
        UIView.animate(
          withDuration: reduceMotion ? 0.16 : 0.20,
          delay: 0,
          options: [.curveEaseOut, .beginFromCurrentState, .allowUserInteraction],
          animations: {
            tabs.tabBar.alpha = 1
          }
        )
      }
    } else {
      reportLayout(force: forceReport)
      if overlay.isHidden {
        tabs.tabBar.alpha = 1
        tabs.tabBar.transform = .identity
        return
      }
      if slide {
        // Pure GPU-composited slide matching the pushed page curve (no CALayer.mask).
        let animator = UIViewPropertyAnimator(
          duration: 0.28,
          controlPoint1: CGPoint(x: 0.32, y: 0.72),
          controlPoint2: CGPoint(x: 0, y: 1)
        )
        animator.isUserInteractionEnabled = true
        animator.addAnimations {
          tabs.tabBar.alpha = 0.25
          tabs.tabBar.transform = CGAffineTransform(translationX: -width, y: 0)
        }
        animator.addCompletion { [weak self, weak overlay, weak tabs] _ in
          guard let self, self.visibilityAnimSeq == seq else { return }
          self.activeVisibilityAnimator = nil
          guard let overlay, let tabs, !self.requestedVisible || self.keyboardVisible else { return }
          overlay.isHidden = true
          tabs.tabBar.alpha = 1
          tabs.tabBar.transform = .identity
        }
        activeVisibilityAnimator = animator
        animator.startAnimation()
      } else {
        tabs.tabBar.layer.removeAllAnimations()
        tabs.tabBar.transform = .identity
        UIView.animate(
          withDuration: reduceMotion ? 0.14 : 0.16,
          delay: 0,
          options: [.curveEaseOut, .beginFromCurrentState, .allowUserInteraction],
          animations: {
            tabs.tabBar.alpha = 0
          },
          completion: { [weak self, weak overlay, weak tabs] _ in
            guard let self, self.visibilityAnimSeq == seq else { return }
            guard let overlay, let tabs, !self.requestedVisible || self.keyboardVisible else { return }
            overlay.isHidden = true
            tabs.tabBar.alpha = 1
            tabs.tabBar.transform = .identity
          }
        )
      }
    }
  }

  private func reportLayout(force: Bool = false) {
    guard let webView, let tabs = controller, let overlay else { return }
    let visible = requestedVisible && !keyboardVisible && !overlay.isHidden
    let savedTransform = tabs.tabBar.transform
    let barFrame: CGRect
    if savedTransform == .identity {
      barFrame = webView.convert(tabs.tabBar.bounds, from: tabs.tabBar)
    } else {
      let frameInSuper = tabs.tabBar.frame
      barFrame = CGRect(
        x: 0,
        y: overlay.bounds.maxY - frameInSuper.height,
        width: overlay.bounds.width,
        height: frameInSuper.height
      )
    }
    // Reserve actual bottom space, including the home-indicator inset; the
    // WebView itself still extends behind the native translucent bar.
    let inset = visible ? max(0, min(webView.bounds.height, webView.bounds.maxY - barFrame.minY)) : 0
    notice?.position(
      inset: max(inset, noticeInset),
      keyboardReserve: keyboardVisible ? noticeInset : 0,
      atTop: noticeAtTop,
      dark: tabs.overrideUserInterfaceStyle == .dark
    )
    let value = "\(visible ? "true" : "false"),\(Int(inset.rounded())),true"
    guard force || value != lastLayout else { return }
    lastLayout = value
    webView.evaluateJavaScript("window.__maamNativeTabLayout?.(\(value))")
  }

  func tabBarController(_ tabBarController: UITabBarController, shouldSelect viewController: UIViewController) -> Bool {
    guard requestedVisible, !keyboardVisible,
          let index = tabBarController.viewControllers?.firstIndex(of: viewController),
          tabIds.indices.contains(index) else { return false }
    let route = tabIds[index]
    if route == "more" {
      webView?.evaluateJavaScript("window.__maamNativeTabSelected?.('more')")
      return false
    }
    return true
  }

  func tabBarController(_ tabBarController: UITabBarController, didSelect viewController: UIViewController) {
    guard requestedVisible, !keyboardVisible, tabIds.indices.contains(tabBarController.selectedIndex) else { return }
    let route = tabIds[tabBarController.selectedIndex]
    guard route != "more", Self.allowedTabIds.contains(route) else { return }
    webView?.evaluateJavaScript("window.__maamNativeTabSelected?.('\(route)')")
  }
}
