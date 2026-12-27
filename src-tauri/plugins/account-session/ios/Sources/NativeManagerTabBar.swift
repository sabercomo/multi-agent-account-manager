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

  func attach(_ view: WKWebView) {
    if webView === view { return }
    detach()
    webView = view
    view.configuration.userContentController.add(WeakHandler(self), name: Self.handler)
    let center = NotificationCenter.default
    observers.append(center.addObserver(forName: UIResponder.keyboardWillShowNotification, object: nil, queue: .main) { [weak self] _ in
      self?.keyboardVisible = true
      self?.applyVisibility()
    })
    observers.append(center.addObserver(forName: UIResponder.keyboardWillHideNotification, object: nil, queue: .main) { [weak self] _ in
      self?.keyboardVisible = false
      self?.applyVisibility()
    })
  }

  deinit { detach() }

  private func detach() {
    webView?.configuration.userContentController.removeScriptMessageHandler(forName: Self.handler)
    observers.forEach { NotificationCenter.default.removeObserver($0) }
    observers.removeAll()
    controller?.willMove(toParent: nil)
    controller?.view.removeFromSuperview()
    controller?.removeFromParent()
    overlay?.removeFromSuperview()
    controller = nil
    overlay = nil
    lastLayout = nil
    requestedVisible = false
    keyboardVisible = false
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
    tabs.selectedIndex = max(0, min(selectedIndex, max(0, specs.count - 2)))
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

  func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
    guard isLocalManager(message), let state = message.body as? [String: Any],
          let route = state["route"] as? String,
          let visible = state["visible"] as? Bool else { return }
    let english = state["english"] as? Bool ?? false
    let dark = state["dark"] as? Bool ?? false
    let specs = parseSpecs(from: state, english: english)
    let nextIds = specs.map(\.id)
    let selectedIndex = nextIds.firstIndex(of: route) ?? 0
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
    let clampedIndex = max(0, min(selectedIndex, max(0, nextIds.count - 2)))
    if tabs.selectedIndex != clampedIndex { tabs.selectedIndex = clampedIndex }
    applyVisibility(forceReport: true)
  }

  private func applyVisibility(forceReport: Bool = false) {
    guard let overlay, let tabs = controller else { return }
    overlay.isHidden = !requestedVisible || keyboardVisible
    overlay.superview?.bringSubviewToFront(overlay)
    if !overlay.isHidden {
      overlay.superview?.layoutIfNeeded()
      tabs.view.layoutIfNeeded()
    }
    reportLayout(force: forceReport)
  }

  private func reportLayout(force: Bool = false) {
    guard let webView, let tabs = controller, let overlay else { return }
    let visible = !overlay.isHidden
    let barFrame = webView.convert(tabs.tabBar.bounds, from: tabs.tabBar)
    // Reserve actual bottom space, including the home-indicator inset; the
    // WebView itself still extends behind the native translucent bar.
    let inset = visible ? max(0, min(webView.bounds.height, webView.bounds.maxY - barFrame.minY)) : 0
    let value = "\(visible ? "true" : "false"),\(Int(inset.rounded()))"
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
