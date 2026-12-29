import UIKit

/// Shared motion preference combining iOS system Reduce Motion with the in-app
/// Appearance -> Reduce Motion toggle so native chrome matches WebView transitions.
enum AppMotionSettings {
  static var reduceMotion = false
  static var isReduced: Bool { reduceMotion || UIAccessibility.isReduceMotionEnabled }
}

/// Transient in-app status, not an OS notification. Mounted beside the local
/// manager web view so it stays above a moving keyboard without blocking search,
/// and docks to the top safe area whenever a bottom sheet covers the lower screen.
final class ManagerNotice: UIVisualEffectView {
  private let label = UILabel()
  private let symbol = UIImageView()
  private let close = UIButton(type: .system)
  private let action = UIButton(type: .system)
  private var bottom: NSLayoutConstraint?
  private var keyboardBottom: NSLayoutConstraint?
  private var topLimit: NSLayoutConstraint?
  private var topPin: NSLayoutConstraint?
  private var bottomLimit: NSLayoutConstraint?
  private var atTop = false
  private var dismiss: ((Bool) -> Void)?
  private var shown = false

  init(container: UIView) {
    super.init(effect: UIBlurEffect(style: .systemMaterial))
    isHidden = true
    layer.cornerRadius = 22
    layer.cornerCurve = .continuous
    clipsToBounds = true
    layer.borderWidth = 0.5
    translatesAutoresizingMaskIntoConstraints = false
    container.addSubview(self)
    let anchor = bottomAnchor.constraint(equalTo: container.safeAreaLayoutGuide.bottomAnchor, constant: -10)
    anchor.priority = .defaultHigh
    bottom = anchor
    let topConstraint = topAnchor.constraint(greaterThanOrEqualTo: container.safeAreaLayoutGuide.topAnchor, constant: 8)
    topLimit = topConstraint
    let pinnedTop = topAnchor.constraint(equalTo: container.safeAreaLayoutGuide.topAnchor, constant: 8)
    pinnedTop.priority = .required - 1
    topPin = pinnedTop
    let lowerBound = bottomAnchor.constraint(lessThanOrEqualTo: container.safeAreaLayoutGuide.bottomAnchor, constant: -8)
    bottomLimit = lowerBound
    label.font = .preferredFont(forTextStyle: .subheadline)
    label.adjustsFontForContentSizeCategory = true
    label.numberOfLines = 0
    label.textColor = .label
    symbol.contentMode = .scaleAspectFit
    close.setImage(UIImage(systemName: "xmark.circle.fill"), for: .normal)
    close.tintColor = .secondaryLabel
    close.addTarget(self, action: #selector(closeTapped), for: .touchUpInside)
    action.addTarget(self, action: #selector(actionTapped), for: .touchUpInside)
    action.titleLabel?.font = .preferredFont(forTextStyle: .subheadline)
    action.titleLabel?.adjustsFontForContentSizeCategory = true
    action.titleLabel?.lineBreakMode = .byTruncatingTail
    action.setContentCompressionResistancePriority(.defaultLow, for: .horizontal)
    let row = UIStackView(arrangedSubviews: [symbol, label, action, close])
    row.spacing = 10
    row.setCustomSpacing(2, after: action)
    action.isHidden = true
    row.alignment = .center
    row.translatesAutoresizingMaskIntoConstraints = false
    contentView.addSubview(row)
    let width = widthAnchor.constraint(equalTo: container.safeAreaLayoutGuide.widthAnchor, constant: -32)
    width.priority = .defaultHigh
    if #available(iOS 15, *) {
      let limit = bottomAnchor.constraint(lessThanOrEqualTo: container.keyboardLayoutGuide.topAnchor, constant: -10)
      limit.priority = .required - 1
      limit.isActive = true
      keyboardBottom = limit
    }
    NSLayoutConstraint.activate([
      centerXAnchor.constraint(equalTo: container.safeAreaLayoutGuide.centerXAnchor), width,
      widthAnchor.constraint(lessThanOrEqualToConstant: 500), anchor, topConstraint,
      row.leadingAnchor.constraint(equalTo: contentView.leadingAnchor, constant: 16),
      row.trailingAnchor.constraint(equalTo: contentView.trailingAnchor, constant: -4),
      row.topAnchor.constraint(equalTo: contentView.topAnchor, constant: 6),
      row.bottomAnchor.constraint(equalTo: contentView.bottomAnchor, constant: -6),
      action.heightAnchor.constraint(greaterThanOrEqualToConstant: 44),
      action.widthAnchor.constraint(lessThanOrEqualTo: widthAnchor, multiplier: 0.32),
      close.widthAnchor.constraint(equalToConstant: 44), close.heightAnchor.constraint(equalToConstant: 44),
      symbol.widthAnchor.constraint(equalToConstant: 22), symbol.heightAnchor.constraint(equalToConstant: 22)
    ])
    addGestureRecognizer(UIPanGestureRecognizer(target: self, action: #selector(pan(_:))))
  }

  required init?(coder: NSCoder) { nil }

  func position(inset: CGFloat, keyboardReserve: CGFloat, atTop: Bool, dark: Bool) {
    overrideUserInterfaceStyle = dark ? .dark : .light
    layer.borderColor = UIColor.separator.resolvedColor(with: traitCollection).cgColor
    let prevBottom = bottom?.constant ?? 0
    let placementChanged = self.atTop != atTop
    self.atTop = atTop
    if atTop {
      bottom?.isActive = false
      keyboardBottom?.isActive = false
      topLimit?.isActive = false
      topPin?.isActive = true
      bottomLimit?.isActive = true
    } else {
      topPin?.isActive = false
      bottomLimit?.isActive = false
      bottom?.isActive = true
      keyboardBottom?.isActive = true
      topLimit?.isActive = true
      bottom?.constant = -10 - max(0, inset - (superview?.safeAreaInsets.bottom ?? 0))
      keyboardBottom?.constant = -10 - keyboardReserve
    }
    let insetChanged = abs((bottom?.constant ?? 0) - prevBottom) > 0.5
    if shown {
      superview?.bringSubviewToFront(self)
      if placementChanged || insetChanged {
        superview?.layoutIfNeeded()
      }
    }
  }

  func show(text: String, warning: Bool, english: Bool, actionTitle: String, onDismiss: @escaping (Bool) -> Void) {
    action.setTitle(actionTitle, for: .normal)
    action.isHidden = actionTitle.isEmpty
    dismiss = onDismiss
    symbol.image = UIImage(systemName: warning ? "exclamationmark.triangle.fill" : "info.circle.fill")
    symbol.tintColor = warning ? .systemOrange : .systemBlue
    close.accessibilityLabel = english ? "Dismiss" : "关闭提示"
    label.text = text
    if !shown {
      isHidden = false
      alpha = 0
      let offsetY: CGFloat = atTop ? -14 : 14
      transform = AppMotionSettings.isReduced ? .identity : CGAffineTransform(translationX: 0, y: offsetY)
    }
    shown = true
    superview?.bringSubviewToFront(self)
    superview?.layoutIfNeeded()
    settle()
    UIAccessibility.post(notification: .announcement, argument: text)
  }

  func hide() {
    guard shown else { return }
    shown = false
    dismiss = nil
    settle()
  }

  @objc private func closeTapped() { finish(selected: false) }
  @objc private func actionTapped() { finish(selected: true) }

  private func finish(selected: Bool) {
    let callback = dismiss
    hide()
    callback?(selected)
  }

  private func settle() {
    let reduced = AppMotionSettings.isReduced
    UIView.animate(withDuration: shown ? (reduced ? 0.16 : 0.23) : 0.16, delay: 0,
                   options: [.curveEaseOut, .beginFromCurrentState, .allowUserInteraction]) {
      self.alpha = self.shown ? 1 : 0
      if self.shown || reduced {
        self.transform = .identity
      } else if self.atTop {
        self.transform = CGAffineTransform(translationX: 0, y: min(-18, self.transform.ty - 12))
      } else {
        self.transform = CGAffineTransform(translationX: 0, y: max(18, self.transform.ty + 12))
      }
    } completion: { _ in
      if !self.shown {
        self.isHidden = true
        self.label.text = nil
        self.transform = .identity
      }
    }
  }

  @objc private func pan(_ gesture: UIPanGestureRecognizer) {
    guard shown else { return }
    let rawY = gesture.translation(in: superview).y
    let vy = gesture.velocity(in: superview).y
    let dir: CGFloat = atTop ? -1 : 1
    let progress = rawY * dir
    switch gesture.state {
    case .changed:
      if !AppMotionSettings.isReduced {
        let ty: CGFloat
        if progress >= 0 {
          ty = rawY
        } else {
          let overshoot = -progress
          let damped = (overshoot * 24 * 0.35) / (24 + 0.35 * overshoot)
          ty = -damped * dir
        }
        transform = CGAffineTransform(translationX: 0, y: ty)
      }
      alpha = progress > 0 ? max(0.2, 1 - progress / max(1, bounds.height)) : 1
    case .ended:
      let dismissVel = vy * dir
      let shouldDismiss = (progress >= 28 && dismissVel >= -80) || (progress >= 14 && dismissVel > 320)
      if shouldDismiss { closeTapped() }
      else { settle() }
    case .cancelled, .failed: settle()
    default: break
    }
  }
}
