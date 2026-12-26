# iOS 原生底栏接入（2026-12-26）
原 Neon 视觉稿不接入。仅替换当前应用的 iOS 底部三栏，使用 UIKit 系统 UITabBarController（iOS 26 下系统 Liquid Glass，旧系统自动原生降级），保留原 WKWebView、Tauri Rust IPC、业务界面和原有 routes。
- NativeManagerTabBar.swift：本地 manager WebView 只允许 tauri://localhost or tauri.localhost main frame 向 native tab controller 发送小型 UI 状态；不传账号、消息、登录数据。原生选中回调使用现有 data-mobile-tab 事件；JS render 同步选中、未读、需登录状态、更新、语言、深浅色及 visibility。键盘或模态/群详情时收起；由实际 tabBar frame 计算 CSS 滚动底部空间。直到 native ack 才隐藏 HTML fallback。Android/桌面及旧宿主无影响。
- npm ci --offline + npm run build 成功，git diff --check 正常。
- Swift 独立编译使用 xcrun --sdk iphonesimulator swiftc，目标 arm64-apple-ios16.0-simulator，实际 SDK 26.2，成功。
- iPhone 17 / iOS 26.3 Simulator，独立合成 WKWebView/tauri://localhost 测试壳实际运行（不读取账号、不安装真实 App）：native:true:83，system_tabs=3，bar frame (0,791,402,83)，原生 delegate 选 contacts 回调 JS，JS me 同步 selectedIndex=2，modal 隐藏 native:false:0，截图真实系统浮动胶囊。测试壳已卸载。原生真实手指点击和完整 App 尚未验证。
- 构建阻塞：Mac 暂无 cargo/Rust，未完成 Tauri IPA 链路、未签名/发布/推送/安装真实应用。后续需完整 iOS build，模拟器或用户手机验收各入口，再考虑签名安装。

## 12:37 用户反馈底栏文字漂移修复
最初在系统控制器创建时使用空标题，再于首次 state 上报后写入文本，造成未选中项标题首次排版错位。已改为初始化时即传入本地化标题、选中索引及深浅色；后续只对变化的标题、角标、主题和选中索引赋值。iPhone17 模拟器重拍三项标题同基线且与图标居中对应。实际 UIView hitTest：三个独立 UIKit 原生按钮分别 94×54pt，文字和图标六个命中点对应三个相同按钮对象，不再漂移。路由回传及模态隐藏仍通过。此为合成测试页，完整 Tauri App 尚未构建安装。
