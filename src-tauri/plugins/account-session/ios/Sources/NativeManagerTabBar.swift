import UIKit
import WebKit

/// A system tab controller layered over the existing local manager WebView.
/// The webview and Tauri business state never move or get recreated.
final class NativeManagerTabBar: NSObject, WKScriptMessageHandler, UITabBarControllerDelegate {
  private static let handler = "maamNativeTabs"
  private let routes = ["messages", "contacts", "me"]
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

  private func install(english: Bool, selectedIndex: Int, dark: Bool) -> Tabs? {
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
    let titles = english ? ["Messages", "Contacts", "Me"] : ["消息", "联系人", "我"]
    tabs.overrideUserInterfaceStyle = dark ? .dark : .light
    tabs.viewControllers = ["message", "person.crop.circle", "person"].enumerated().map { index, symbol in
      let page = UIViewController()
      page.view.backgroundColor = .clear
      page.tabBarItem = UITabBarItem(title: titles[index], image: UIImage(systemName: symbol), tag: index)
      return page
    }
    tabs.selectedIndex = selectedIndex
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
          let route = state["route"] as? String, let index = routes.firstIndex(of: route),
          let visible = state["visible"] as? Bool else { return }
    let english = state["english"] as? Bool ?? false
    let dark = state["dark"] as? Bool ?? false
    guard let tabs = install(english: english, selectedIndex: index, dark: dark) else { return }
    requestedVisible = visible
    let titles = english ? ["Messages", "Contacts", "Me"] : ["消息", "联系人", "我"]
    for (index, item) in (tabs.tabBar.items ?? []).enumerated() where index < titles.count {
      if item.title != titles[index] { item.title = titles[index] }
    }
    let unread = max(0, min(9999, state["unread"] as? Int ?? 0))
    let unreadBadge: String? = unread > 0 ? (unread > 99 ? "99+" : String(unread)) : ((state["authWarning"] as? Bool ?? false) ? "!" : nil)
    let updateBadge: String? = (state["hasUpdate"] as? Bool ?? false) ? "•" : nil
    if let item = tabs.tabBar.items?[0], item.badgeValue != unreadBadge { item.badgeValue = unreadBadge }
    if let item = tabs.tabBar.items?[2], item.badgeValue != updateBadge { item.badgeValue = updateBadge }
    let style: UIUserInterfaceStyle = dark ? .dark : .light
    if tabs.overrideUserInterfaceStyle != style { tabs.overrideUserInterfaceStyle = style }
    if tabs.selectedIndex != index { tabs.selectedIndex = index }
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

  func tabBarController(_ tabBarController: UITabBarController, didSelect viewController: UIViewController) {
    guard requestedVisible, !keyboardVisible, routes.indices.contains(tabBarController.selectedIndex) else { return }
    let route = routes[tabBarController.selectedIndex]
    webView?.evaluateJavaScript("window.__maamNativeTabSelected?.('\(route)')")
  }
}
