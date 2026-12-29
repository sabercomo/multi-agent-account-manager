# Diehao · Desktop and iOS

Keep your Muse, Dot, Cue and other AI accounts in one contact list. Chat with one at a time, or invite several into a group to work together.

**[Download for Windows, macOS and iOS](https://github.com/sabercomo/multi-agent-account-manager/releases)** · [Desktop source](https://github.com/sabercomo/multi-agent-account-manager/tree/feat/desktop-t3-hallmark-ui) · [iOS source](https://github.com/sabercomo/multi-agent-account-manager/tree/feat/ios-orca-v9-0917-merge) · [Upstream project](https://github.com/ldjx7/multi-agent-account-manager)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/desktop-t3/desktop-dark.png">
  <img src="docs/desktop-t3/desktop-light.png" alt="Muse, Dot and Cue planning a podcast about the sounds of the city in a desktop group chat" width="100%">
</picture>

<sub>Three accounts plan a podcast together. All demos use fictional accounts and conversations. <a href="docs/desktop-t3/desktop-light.png">Light screenshot</a> · <a href="docs/desktop-t3/desktop-dark.png">Dark screenshot</a></sub>

## Desktop · Reorder platforms and add accounts

Press and hold a sidebar icon or a platform name in Contacts, then drag to reorder. Both lists stay in sync across restarts. Unavailable platforms appear in gray at the bottom.

Click **+** in Contacts to choose a platform, add a name and group, then sign in. Expand “Network and sign-in” to configure a proxy or time zone.

![Move Dot in the sidebar, reorder Muse in Contacts and add a Muse account](docs/desktop-t3/desktop-flow.gif)

<sub>Desktop frontend recording · <a href="docs/desktop-t3/platforms-light.png">Choose a platform</a> · <a href="docs/desktop-t3/add-dark.png">Account details</a>. On macOS, switch between a translucent and a solid sidebar.</sub>

## Windows · Diehao T3

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/desktop-t3/windows-dark.png">
  <img src="docs/desktop-t3/windows-light.png" alt="Windows contacts and a group chat with Muse, Dot and Cue planning a weekend walk" width="100%">
</picture>

<sub>T3 frontend on Windows 10 with sample accounts and messages. <a href="docs/desktop-t3/windows-light.png">Light mode</a> · <a href="docs/desktop-t3/windows-dark.png">Dark mode</a> · <a href="docs/desktop-t3/windows-platforms.png">Add an account</a></sub>

## iOS 0.9.18 · Messages, contacts and group chat

Filter unread conversations in Messages, then select and regroup accounts in Contacts. Swipe left in a chat to open details and swipe right from the left edge to return. Search a group by member or message text.

**[Download iOS 0.9.18 IPA](https://github.com/sabercomo/multi-agent-account-manager/releases/download/ios-v0.9.18-redesign.1/account-manager-ios-unsigned.ipa)** · [Release notes and SHA-256](https://github.com/sabercomo/multi-agent-account-manager/releases/tag/ios-v0.9.18-redesign.1)

<p align="center">
  <img src="docs/ios-redesign/0.9.18/messages.png" width="30%" alt="Messages on iPhone 17">
  &nbsp;
  <img src="docs/ios-redesign/0.9.18/contacts.png" width="30%" alt="Contacts and quotas">
  &nbsp;
  <img src="docs/ios-redesign/0.9.18/chat-dark.png" width="30%" alt="Group chat in dark mode">
</p>

<details>
<summary>iPhone 17 recordings and more screenshots</summary>

<p align="center">
  <img src="docs/ios-redesign/0.9.18/chat-swipe-details.gif" width="40%" alt="Swipe left to open chat details and swipe right to return">
  &nbsp;
  <img src="docs/ios-redesign/0.9.18/contacts-grouping.gif" width="40%" alt="Move selected accounts to a group">
</p>
<p align="center">
  <img src="docs/ios-redesign/0.9.18/group-chat.png" width="23%" alt="Group chat">
  <img src="docs/ios-redesign/0.9.18/group-info.png" width="23%" alt="Group details">
  <img src="docs/ios-redesign/0.9.18/search.png" width="23%" alt="Search results">
  <img src="docs/ios-redesign/0.9.18/selection-dark.png" width="23%" alt="Multiple selection">
</p>
<sub>iOS 0.9.18 r5 · Real iPhone 17 simulator recording on iOS 26.3 using fictional accounts and sample conversations. The grouping demo briefly shows an offline demo-account notice. Recordings are trimmed and sped up.</sub>
<p align="center">
  <img src="docs/ios-redesign/0.9.18/messages-dark.png" width="23%" alt="Dark messages">
  <img src="docs/ios-redesign/0.9.18/details-dark.png" width="23%" alt="Dark group details">
  <img src="docs/ios-redesign/0.9.18/groups.png" width="23%" alt="Bulk group management">
  <img src="docs/ios-redesign/0.9.18/move.png" width="23%" alt="Move to group sheet">
</p>
</details>

## Before installing

- **Windows**　[Download the x64 installer](https://github.com/sabercomo/multi-agent-account-manager/releases/download/v0.9.15-redesign.2/account-manager-windows-t3-x64-setup.exe) for Windows 10 or 11. This unsigned community build uses the same installation and data directories as the upstream app. Back up your data first. Keep the upstream version if you need Pro features.
- **macOS**: Apple Silicon, macOS 13 or later. Extract the ZIP and open 叠号 T3. The app uses a separate data directory and does not automatically import accounts from the upstream app. Ad hoc signed, not notarized by Apple.
- **iOS**　[Download the unsigned 0.9.18 IPA](https://github.com/sabercomo/multi-agent-account-manager/releases/download/ios-v0.9.18-redesign.1/account-manager-ios-unsigned.ipa) for iOS 16 or later. Self-sign the IPA. It shares the upstream bundle ID, so back up your data before replacing an existing installation.

This is an independent fork of [ldjx7/multi-agent-account-manager](https://github.com/ldjx7/multi-agent-account-manager), not an official upstream release. Licensed under [Apache-2.0](LICENSE). See [Releases](https://github.com/sabercomo/multi-agent-account-manager/releases) for source commits and SHA-256 checksums.

<details>
<summary>Upstream project, tutorials and development docs</summary>

## Upstream Project Documentation · Multi-Agent Account Manager (Diehao)

[简体中文](README.md) | **English**

[![Website](https://img.shields.io/badge/Website-diehao.ldjx7.qzz.io-1556e8?style=flat-square)](https://diehao.ldjx7.qzz.io)
[![Guide](https://img.shields.io/badge/Guide-Visual%20Handbook-0ea5e9?style=flat-square)](https://diehao.ldjx7.qzz.io/guide)
[![Release](https://img.shields.io/github/v/release/ldjx7/multi-agent-account-manager?style=flat-square&label=Release)](https://github.com/ldjx7/multi-agent-account-manager/releases)
[![Platforms](https://img.shields.io/badge/Platforms-macOS%20%7C%20Windows%20%7C%20Android%20%7C%20iOS-2ea44f?style=flat-square)](#download--installation)
[![X](https://img.shields.io/badge/X-@ldjx__7-000000?style=flat-square&logo=x&logoColor=white)](https://x.com/ldjx_7)
[![License](https://img.shields.io/badge/License-Apache--2.0-blue?style=flat-square)](LICENSE)
[![LINUX DO](https://img.shields.io/badge/Community-LINUX%20DO-0064e0?style=flat-square)](https://linux.do/)

> **Website**: [diehao.ldjx7.qzz.io](https://diehao.ldjx7.qzz.io) | **Visual Guide**: [diehao.ldjx7.qzz.io/guide](https://diehao.ldjx7.qzz.io/guide) | **Telegram**: [Join](https://t.me/+MvesIGdQFGxiODk9) | **QQ Group 3**: **`1138663613`**

[Quick Start](#3-minute-quick-start) · [Features](#key-features) · [Screenshots](#screenshots) · [Download](#download--installation) · [Development](#local-development)

<!-- SPONSORS:START -->
## Sponsors

> Sponsored by third parties. Diehao is not affiliated with or liable for these services.

<table>
  <tr>
    <td align="center" width="410">
      <a href="https://api.diehao.top/r/sp/yund_pro?src=readme" target="_blank" rel="noopener noreferrer"><img src="https://api.diehao.top/sponsors/yund-poster-wide.jpg?v=20261222" alt="YunD.Pro 云巅" width="360" /></a><br />
      <a href="https://api.diehao.top/r/sp/yund_pro?src=readme" target="_blank" rel="noopener noreferrer"><strong>YunD.Pro 云巅</strong></a> <code>批发低至1元</code> · <a href="https://api.diehao.top/r/sp/yund_pro?src=readme" target="_blank" rel="noopener noreferrer">Visit ↗</a><br /><sub>叠号专属 Muse CK 号一键导入，AI 订阅代充 · 成品号 · 邮箱</sub>
    </td>
    <td align="center" width="410">
      <a href="https://api.diehao.top/r/sp/pepeip?src=readme" target="_blank" rel="noopener noreferrer"><img src="https://api.diehao.top/sponsors/pepeip-poster-wide.jpg?v=20261222e" alt="PepeIP" width="360" /></a><br />
      <a href="https://api.diehao.top/r/sp/pepeip?src=readme" target="_blank" rel="noopener noreferrer"><strong>PepeIP</strong></a> <code>赞助商</code> · <a href="https://api.diehao.top/r/sp/pepeip?src=readme" target="_blank" rel="noopener noreferrer">Visit ↗</a><br /><sub>海外原生静态住宅 IP 与跨境业务服务器资源，适用于跨境电商与海外业务环境</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="410">
      <a href="https://api.diehao.top/r/sp/proxylane?src=readme" target="_blank" rel="noopener noreferrer"><img src="https://api.diehao.top/sponsors/proxylane-readme-en.png?v=20261224" alt="ProxyLane" width="360" /></a><br />
      <a href="https://api.diehao.top/r/sp/proxylane?src=readme" target="_blank" rel="noopener noreferrer"><strong>ProxyLane</strong></a> <code>7 折优惠</code> · <a href="https://api.diehao.top/r/sp/proxylane?src=readme" target="_blank" rel="noopener noreferrer">Visit ↗</a><br /><sub>One static home IP per account in 20+ countries: dedicated, the same IP for the whole term, unlimited traffic, HTTP and SOCKS5. Also residential pools in 195 countries with {session} sticky sessions up to 72 hours, 98.7% of IPs rated low risk by Scamalytics. Use code DIEHAO30 for 30% off, one use per account.</sub>
    </td>
    <td width="410"></td>
  </tr>
</table>
<!-- SPONSORS:END -->

## Join the Community

<table>
  <tr>
    <td align="center"><img src="public/community-qr-2.jpg" alt="QQ Group 3 QR Code" width="170" /><br/><sub><b>QQ Group 3</b><br/><code>1138663613</code></sub></td>
    <td align="center"><img src="public/community-wechat-qr-2.jpg" alt="WeChat Group 4 QR Code" width="170" /><br/><sub><b>WeChat Group 4</b><br/>Scan to join</sub></td>
    <td align="center"><img src="public/community-qr.jpg" alt="Author QQ QR Code" width="170" /><br/><sub><b>Author QQ</b><br/><code>550964438</code></sub></td>
    <td align="center"><img src="public/community-wechat-qr.jpg" alt="Author WeChat QR Code" width="170" /><br/><sub><b>Author WeChat</b><br/>Personal contact</sub></td>
  </tr>
</table>

> Bug reports, feature requests & workflows | [Telegram](https://t.me/+MvesIGdQFGxiODk9) · [X (`@ldjx_7`)](https://x.com/ldjx_7)

## Token Sponsor

If Diehao saves you time, feel free to sponsor a few AI tokens ☕ (free & open source, completely optional!).

<p>
  <img src="public/sponsor-wechat.jpg" alt="WeChat Pay QR Code" width="170" />
  <img src="public/sponsor-alipay.jpg" alt="Alipay QR Code" width="170" />
  <img src="public/sponsor-binance.png" alt="Binance Pay QR Code" width="170" />
</p>

---

**Diehao** is a cross-platform AI multi-account workbench built with Tauri 2 (macOS / Windows / Android / iOS). Keep multiple accounts strictly isolated in one app, orchestrate group chats, bind per-account IPs, and sync across desktop and mobile.

## 3-Minute Quick Start

1. **Install & launch**: Download from [Releases](https://github.com/ldjx7/multi-agent-account-manager/releases). On macOS, drag to `/Applications` and run `xattr -rd com.apple.quarantine /Applications/叠号.app` if blocked; on Windows, click **More info → Run anyway**.
2. **Add your first account**: Pick a platform on the left → click **+ Add** to sign in. If Google sign-in is blocked, export cookies from Chrome and paste them in.
3. **Explore as needed**: Use **Proxy Pool** for separate exit IPs, **QR Sync** for mobile, or **Group Chat** to coordinate multiple AIs.

> Step-by-step illustrated walkthroughs live at **[diehao.ldjx7.qzz.io/guide](https://diehao.ldjx7.qzz.io/guide)**.

## Supported Platforms

| Platform | Highlights |
| --- | --- |
| **Muse · Meta** | Native isolation, direct Noise/Protobuf protocol, rich media & quota sync |
| **Hark** | Native isolation, direct protocol, browser OAuth, daily/monthly quota sync |
| **Cue · Manus** | Streaming protocol, multi-roles (official cloud Agents + isolated local personas), credit sync |
| **Xiaodou · Doubao** | Direct protocol via SMS code, QR scan, or Cookie |
| **ChatGPT · Dot** | Official OAuth login, native protocol, 5h / weekly / Credits quotas |
| **Gemini · Google** | Cookie import supported |
| **Custom Sites / API / CLI** | Presets for ChatGPT, Claude, Gemini, DeepSeek, Kimi & Grok, plus any web app or OpenAI-compatible API |

## Key Features

- **Account Isolation & Live Quotas**: OS-native isolated containers (`v0.8+` SQLite storage), compact quota tracking (2s hover details on desktop), and one-click lightweight ↔ WebView switching.
- **Multi-AI Group Chat & Media**: **Parallel / Review / A2A Relay / Commander** modes, `@channel` auto-switching, chunked drag-and-drop video upload (500MB), PDF / DOCX / XLSX text extraction, inline PDF preview, and cross-platform video downloads (saved to Photos on mobile).
- **Creative Studio / Infinite Canvas (Pro)**: Multi-reference image-to-video, custom durations (up to 30s+), and AI-driven canvas workflow creation directly from direct/group chats.
- **One-Click Broadcast (Desktop & Mobile)**: Dedicated **Broadcast** tab in Settings (direct entry in Mobile "Me" tab) that hides unlogged channels and concurrently sends a preset or custom prompt to all logged-in accounts in selected channels.
- **4-Platform Proxy Pool (sing-box)**: Built into macOS, Windows, iOS, and Android with subscription import, target-platform probes (Muse / Hark / Cue) with warm-connection RTT, bypass-TUN, Resin IP rotation, 2-hop pre-proxy, and Clash Verge support.
- **Zero-Knowledge Encrypted Sync**: One-time LAN QR transfer, optional Cloudflare relay, Docker / CF Workers WebSocket realtime sync, WebDAV, and `.maam` snapshots with full Meta subdomain cookie sync (add-only merge).
- **Local MCP Server & Computer Use**: Built-in `127.0.0.1` Bearer-authenticated MCP server (never exposes cookies) letting external agents list/call accounts and studio workflows; 10 desktop tools, tiered approvals, `Cmd/Ctrl+Shift+Esc` kill switch, and E2EE mobile remote control.
- **Companion, IM & Cross-Platform Polish**: Auto-updating Chrome/Edge sidebar extension, WeChat iLink / QQ Bot bridges, shared Markdown notebook, dark theme + Liquid Glass UI across all 4 platforms, built-in free translation, Android 16KB page alignment, and Simplified Chinese iOS prompts.

## Screenshots

<p align="center">
  <img src="docs/screenshots/desktop-v05-overview.png" alt="Desktop Overview" width="90%" />
</p>

<p align="center">
  <img src="docs/screenshots/desktop-group-chat.png" alt="Multi-AI Group Chat" width="49%" />
  <img src="docs/screenshots/desktop-v05-proxy-pool.png" alt="Built-in Proxy Pool" width="49%" />
</p>

<p align="center">
  <img src="docs/screenshots/android-muse-accounts.png" alt="Mobile Accounts" width="210" />
  <img src="docs/screenshots/android-muse-chat.png" alt="Mobile Isolated Chat" width="210" />
  <img src="docs/screenshots/desktop-v05-cue-roles.png" alt="Cue Multi-Roles" width="380" />
</p>

## Download & Installation

Download from [GitHub Releases](https://github.com/ldjx7/multi-agent-account-manager/releases) (in-place upgrades keep all accounts):

| Platform | File | Notes |
| --- | --- | --- |
| macOS | `account-manager-macos-universal.dmg` | Apple Silicon & Intel (macOS 14+); drag to `/Applications`, run `xattr -rd com.apple.quarantine /Applications/叠号.app` if warned |
| Windows | `account-manager-windows-x64-setup.exe` | x64 (Win 10 / 11); SmartScreen → More info → Run anyway; WebView2 required |
| Android | `account-manager-android-universal-release.apk` | Android 7.0+ (16KB page-aligned for Android 15/16); allow unknown apps; SHA-256 verified in-app updates |
| iOS | `account-manager-ios-unsigned.ipa` | Unsigned iOS 17.0+ IPA (Simplified Chinese prompts); self-sign via Sideloadly / SideStore / AltStore |
| Browser Extension | `account-manager-browser-extension.zip` | Load unpacked in Chrome / Edge Developer Mode |

> Self-hosted sync server: `ghcr.io/ldjx7/diehao-sync-server:latest` ([`sync-server/`](sync-server)) | [![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/ldjx7/multi-agent-account-manager/tree/main/sync-server-cf)

## Local Development

Requirements: Node.js 22+, Rust 1.85+, Go 1.25+ (mobile sing-box), Android SDK/NDK 26+, macOS + Xcode (iOS).

```bash
npm ci
npm run tauri -- dev
npm run tauri -- build
bash scripts/build-ios-ipa.sh
cd sync-server && docker compose up -d
cd sync-server-cf && npx wrangler deploy
```

## Credits & License

- References: [qybaihe/botark](https://github.com/qybaihe/botark), [Resinat/Resin](https://github.com/Resinat/Resin).
- Licensed under [Apache-2.0](LICENSE). Active in [LINUX DO](https://linux.do/). Releases provide both Official builds and pure open-source Community builds (`account-manager-community-*`); see [PRIVACY.md](PRIVACY.md) for build differences, outbound requests, and SHA-256 verification.

</details>
