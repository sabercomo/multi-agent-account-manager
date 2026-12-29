import { iosFilterActions, iosPin } from "./ios_inbox";
import type {
  AccountRecord,
  ExternalAgentRecord,
  GroupChatMessage,
  GroupChatRecord,
  GroupMediaAttachment,
  GroupWorkflowMode,
  ManagerSnapshot,
  ProviderId,
  ProviderInfo,
} from "./types";
import {
  IOS_ICONS,
  type IosRootTabId,
  getIosTabMeta,
  isIosTabLayoutDefault,
  renderIosNavbar,
  renderIosRoomNavbar,
} from "./ios_redesign";

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatBytes(bytes: number | null | undefined): string {
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return "";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileExtBadge(att: GroupMediaAttachment): string {
  const name = (att.name || att.url || "").trim();
  const m = /\.([a-zA-Z0-9]{1,5})(?:$|[?#])/.exec(name);
  if (m) return m[1].toUpperCase();
  if (att.kind === "video") return "VID";
  if (att.kind === "audio") return "AUD";
  if (att.kind === "image") return "IMG";
  return "FILE";
}

function isImageAttachment(att: GroupMediaAttachment): boolean {
  if (att.kind === "image") return true;
  if ((att.mimeType || "").toLowerCase().startsWith("image/")) return true;
  return /\.(png|jpe?g|gif|webp|bmp|svg|heic)(?:$|[?#])/i.test(att.name || att.url || "");
}

function isSafeDisplayUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("data:image/") ||
    trimmed.startsWith("blob:")
  );
}

export interface IosMultiSelectState {
  mode: "group" | "batch";
  step: "pick" | "config";
  search: string;
  groupFilter: string;
  selected: Array<{ providerId: ProviderId; uuid: string }>;
  groupName: string;
  workflowMode: GroupWorkflowMode;
  batchPrompt: string;
  batchSending: boolean;
  error?: string;
  batchProgress: {
    total: number;
    done: number;
    succeeded: number;
    failed: number;
    errors: string[];
  } | null;
}

export function renderIosMoreSheet(opts: {
  primary: readonly IosRootTabId[];
  overflow: readonly IosRootTabId[];
  supportsProxy: boolean;
  justOpened: boolean;
  english: boolean;
}): string {
  const { primary, overflow, supportsProxy, justOpened, english } = opts;
  const isDefault = isIosTabLayoutDefault(primary, overflow, supportsProxy);
  const tr = (zh: string, en: string) => (english ? en : zh);

  const renderRow = (id: IosRootTabId, zone: "primary" | "overflow", idx: number) => {
    const meta = getIosTabMeta(id);
    const label = english ? meta.labelEn : meta.labelZh;
    if (meta.locked) {
      return `
        <div class="orca-more-row" data-more-id="${esc(id)}" data-more-zone="primary" data-more-idx="0">
          <button class="orca-more-row-tap" type="button" data-ios-more-open="${esc(id)}">
            <span class="orca-more-icon">${meta.icon}</span>
            <span class="orca-more-title">${esc(label)}</span>
          </button>
          <span class="more-lock-badge" aria-label="${esc(tr("始终在最前", "Always first"))}">
            <span>${esc(tr("始终在最前", "Always first"))}</span>
            <span class="more-lock-icon" aria-hidden="true">${IOS_ICONS.lock}</span>
          </span>
        </div>
      `;
    }
    return `
      <div class="orca-more-row" data-more-id="${esc(id)}" data-more-zone="${zone}" data-more-idx="${idx}">
        <button class="orca-more-row-tap" type="button" data-ios-more-open="${esc(id)}">
          <span class="orca-more-icon">${meta.icon}</span>
          <span class="orca-more-title">${esc(label)}</span>
        </button>
        <span class="orca-drag-handle" data-drag-id="${esc(id)}" data-drag-zone="${zone}" role="button" aria-label="${esc(tr(`拖动调整 ${label} 顺序`, `Reorder ${label}`))}">${IOS_ICONS.grip6}</span>
      </div>
    `;
  };

  return `
    <div id="ios-more-backdrop" class="v2-sheet-backdrop">
      <div id="ios-more-panel" class="v2-sheet-panel orca-more-sheet ${justOpened ? "just-opened" : ""}" role="dialog" aria-modal="true" aria-label="${esc(tr("更多", "More"))}">
        <div class="v2-sheet-grabber-wrap" id="ios-more-grabber">
          <div class="v2-sheet-grabber"></div>
        </div>
        <div class="v2-sheet-header">
          <button id="ios-more-reset-btn" class="v2-sheet-btn ${isDefault ? "muted" : ""}" type="button" ${isDefault ? "disabled" : ""}>${esc(tr("重置", "Reset"))}</button>
          <div class="v2-sheet-title">${esc(tr("更多", "More"))}</div>
          <button id="ios-more-done-btn" class="v2-sheet-btn right" type="button">${esc(tr("完成", "Done"))}</button>
        </div>
        <div class="orca-more-hint">${esc(tr("拖动以调整顺序。", "Drag to reorder tabs."))}</div>
        <div class="v2-sheet-scroll ios-sheet-scroll" id="ios-more-scroll">
          <div class="ios-section orca-more-primary-sec">
            <div class="ios-group orca-more-group" id="ios-more-primary" data-drop-zone="primary">
              ${primary.map((id, idx) => renderRow(id, "primary", idx)).join("")}
            </div>
          </div>
          <div class="ios-section">
            <div class="ios-section-header"><span>${esc(tr("在“更多”中", 'In "More"'))}</span></div>
            <div class="ios-group orca-more-group" id="ios-more-overflow" data-drop-zone="overflow">
              ${overflow.map((id, idx) => renderRow(id, "overflow", idx)).join("")}
              <div class="ios-drag-empty-hint ${overflow.length > 0 ? "is-hidden" : ""}">${esc(tr("全部入口已固定到底部导航栏", "All sections are pinned to the tab bar"))}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderIosPromotedRootTab(opts: {
  state: ManagerSnapshot;
  tabId: IosRootTabId;
  english: boolean;
  localizeProviderShort: (p: ProviderInfo) => string;
}): string {
  const { state, tabId, english, localizeProviderShort } = opts;
  const tr = (zh: string, en: string) => (english ? en : zh);

  if (tabId === "notes") {
    const notes = state.notes ?? [];
    return `
      <div class="ios-promoted-root">
        ${renderIosNavbar({
          title: tr("全局笔记本", "Notes"),
          rightHtml: `<button id="ios-promoted-notes-manage" class="ios-nav-btn icon-circle" type="button" aria-label="${esc(tr("新建笔记", "New Note"))}">${IOS_ICONS.plus}</button>`,
        })}
        <div class="mobile-im-scroll">
          <div class="ios-large-title-wrap"><h1 class="ios-large-title">${esc(tr("全局笔记本", "Notes"))}</h1></div>
          <div class="ios-section">
            <div class="ios-group">
              ${
                notes.length === 0
                  ? `<div class="ios-row static no-icon"><div class="ios-row-body"><div class="ios-row-title ios-muted-title">${esc(tr("暂无笔记", "No notes yet"))}</div><div class="ios-row-sub">${esc(tr("点击右上角 + 或在对话中「记入笔记」", "Tap + or save excerpts from any chat"))}</div></div></div>`
                  : notes
                      .slice(0, 40)
                      .map(
                        (n) => `
                          <button class="ios-row no-icon" type="button" data-ios-open-note-id="${esc(n.id)}">
                            <div class="ios-row-body">
                              <div class="ios-row-title">${esc(n.title || tr("未命名笔记", "Untitled"))}</div>
                              <div class="ios-row-sub">${esc((n.content || "").replace(/\s+/g, " ").slice(0, 80) || tr("空白内容", "Empty"))}</div>
                            </div>
                            ${IOS_ICONS.chevron}
                          </button>
                        `
                      )
                      .join("")
              }
            </div>
          </div>
          <div class="ios-section">
            <button id="ios-promoted-open-notes-modal" class="ios-btn-secondary ios-full-btn" type="button">${esc(tr("打开完整笔记本", "Open Full Notebook"))}</button>
          </div>
        </div>
      </div>
    `;
  }

  if (tabId === "prompt-templates") {
    const templates = state.promptTemplates ?? [];
    return `
      <div class="ios-promoted-root">
        ${renderIosNavbar({
          title: tr("Prompt 模板", "Prompt Templates"),
          rightHtml: `<button id="ios-promoted-open-templates" class="ios-nav-btn icon-circle" type="button" aria-label="${esc(tr("管理模板", "Manage Templates"))}">${IOS_ICONS.plus}</button>`,
        })}
        <div class="mobile-im-scroll">
          <div class="ios-large-title-wrap"><h1 class="ios-large-title">${esc(tr("Prompt 模板", "Prompt Templates"))}</h1></div>
          <div class="ios-section">
            <div class="ios-group">
              ${
                templates.length === 0
                  ? `<div class="ios-row static no-icon"><div class="ios-row-body"><div class="ios-row-title ios-muted-title">${esc(tr("暂无模板", "No templates yet"))}</div><div class="ios-row-sub">${esc(tr("在聊天框输入 / 可快速调用", "Type / in chat to insert templates"))}</div></div></div>`
                  : templates
                      .map(
                        (tpl) => `
                          <button class="ios-row no-icon" type="button" data-ios-manage-templates="1">
                            <div class="ios-row-body">
                              <div class="ios-row-title">${esc(tpl.title || tpl.shortcut)}</div>
                              <div class="ios-row-sub">/${esc(tpl.shortcut)} · ${esc((tpl.content || "").replace(/\s+/g, " ").slice(0, 64))}</div>
                            </div>
                            ${IOS_ICONS.chevron}
                          </button>
                        `
                      )
                      .join("")
              }
            </div>
          </div>
        </div>
      </div>
    `;
  }

  if (tabId === "account-groups") {
    const counts = new Map<string, number>();
    for (const acc of state.accounts) {
      const g = acc.groupName?.trim() || tr("未分组", "Ungrouped");
      counts.set(g, (counts.get(g) ?? 0) + 1);
    }
    const entries = [...counts.entries()];
    return `
      <div class="ios-promoted-root">
        ${renderIosNavbar({
          title: tr("账号分组管理", "Account Groups"),
          rightHtml: `<button class="ios-nav-btn bold" type="button" data-open-account-groups="all">${esc(tr("管理", "Manage"))}</button>`,
        })}
        <div class="mobile-im-scroll">
          <div class="ios-large-title-wrap"><h1 class="ios-large-title">${esc(tr("账号分组管理", "Account Groups"))}</h1></div>
          <div class="ios-section">
            <div class="ios-group">
              ${
                entries.length === 0
                  ? `<div class="ios-row static no-icon"><div class="ios-row-body"><div class="ios-row-title ios-muted-title">${esc(tr("暂无账号", "No accounts yet"))}</div></div></div>`
                  : entries
                      .map(
                        ([name, count]) => `
                          <button class="ios-row no-icon" type="button" data-open-account-groups="all">
                            <span class="ios-row-body"><span class="ios-row-title">${esc(name)}</span></span>
                            <span class="ios-row-detail tnum">${count}</span>
                            ${IOS_ICONS.chevron}
                          </button>
                        `
                      )
                      .join("")
              }
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // proxy-pool
  const pools = state.proxyPools ?? [];
  return `
    <div class="ios-promoted-root">
      ${renderIosNavbar({
        title: tr("代理池", "Proxy Pool"),
        rightHtml: `<button id="ios-promoted-open-proxy" class="ios-nav-btn bold" type="button">${esc(tr("管理", "Manage"))}</button>`,
      })}
      <div class="mobile-im-scroll">
        <div class="ios-large-title-wrap"><h1 class="ios-large-title">${esc(tr("代理池", "Proxy Pool"))}</h1></div>
        <div class="ios-section">
          <div class="ios-group">
            ${
              pools.length === 0
                ? `<div class="ios-row static no-icon"><div class="ios-row-body"><div class="ios-row-title ios-muted-title">${esc(tr("尚未创建代理池", "No proxy pools yet"))}</div><div class="ios-row-sub">${esc(tr("点击右上角「管理」添加节点或订阅", "Tap Manage to add nodes or subscriptions"))}</div></div></div>`
                : pools
                    .map((pool) => {
                      const nCount = pool.proxies.length + (pool.subscriptionNodes?.length ?? 0);
                      const assigned = state.accounts.filter((a) => a.proxyPoolId === pool.id).length;
                      return `
                        <button class="ios-row no-icon" type="button" data-ios-open-pool="${esc(pool.id)}">
                          <div class="ios-row-body">
                            <div class="ios-row-title">${esc(pool.name)}</div>
                            <div class="ios-row-sub tnum">${esc(tr(`${nCount} 个节点 · ${assigned} 个账号绑定`, `${nCount} nodes · ${assigned} accounts`))}</div>
                          </div>
                          ${IOS_ICONS.chevron}
                        </button>
                      `;
                    })
                    .join("")
            }
          </div>
        </div>
        <div class="ios-section">
          <div class="ios-group">
            ${state.providers
              .filter((p) => p.enabled)
              .slice(0, 6)
              .map((p) => {
                const c = state.accounts.filter((a) => a.providerId === p.id && a.proxyPoolId).length;
                return `<div class="ios-row static no-icon"><span class="ios-row-body"><span class="ios-row-title">${esc(localizeProviderShort(p))}</span></span><span class="ios-row-detail tnum">${esc(tr(`${c} 已分流`, `${c} routed`))}</span></div>`;
              })
              .join("")}
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderIosAccountProfilePage(opts: {
  state: ManagerSnapshot;
  acc: AccountRecord;
  provider: ProviderInfo;
  providerLogoHtml: string;
  avatarText: string;
  quotaUsedMode: boolean;
  personalized: boolean;
  expiryFullText: string;
  expiryTone: "normal" | "warn" | "critical";
  proxySupports: boolean;
  supportsCookieCopy: boolean;
  english: boolean;
}): string {
  const {
    state,
    acc,
    provider,
    providerLogoHtml,
    avatarText,
    quotaUsedMode,
    personalized,
    expiryFullText,
    expiryTone,
    proxySupports,
    supportsCookieCopy,
    english,
  } = opts;
  const tr = (zh: string, en: string) => (english ? en : zh);
  const isLoggedOut = acc.authState === "logged_out";
  const statusLabel = isLoggedOut
    ? tr("已登出", "Logged out")
    : acc.authState === "authenticated"
      ? tr("在线", "Online")
      : tr("待验证", "Unverified");
  const statusDotClass = isLoggedOut
    ? "err"
    : acc.authState === "authenticated"
      ? "ok"
      : "warn";

  // Never fabricate 100% quota when logged out or backend returned no numeric percent.
  const numericPct =
    !isLoggedOut && typeof acc.quotaPercent === "number" && Number.isFinite(acc.quotaPercent)
      ? Math.max(0, Math.min(100, Math.round(acc.quotaPercent)))
      : null;
  const detailUsedPct =
    !isLoggedOut &&
    typeof acc.quotaDetail?.planUsedPercent === "number" &&
    Number.isFinite(acc.quotaDetail.planUsedPercent)
      ? Math.max(0, Math.min(100, Math.round(acc.quotaDetail.planUsedPercent)))
      : null;
  const usedPct = detailUsedPct ?? numericPct;
  const barToneCls = isLoggedOut
    ? "tone-err is-muted"
    : usedPct === null
      ? "tone-muted"
      : usedPct >= 85
        ? "tone-err"
        : usedPct >= 60
          ? "tone-warn"
          : "tone-tint";
  const cookieToneCls = isLoggedOut || expiryTone === "critical"
    ? "ios-status-err"
    : expiryTone === "warn"
      ? "ios-status-warn"
      : "";
  const quotaHeadline = isLoggedOut
    ? tr("不可用", "Unavailable")
    : usedPct === null
      ? acc.quotaDetail?.planValue || acc.quotaText || tr("额度未知", "Unknown")
      : quotaUsedMode
        ? tr(`已用 ${usedPct}%`, `Used ${usedPct}%`)
        : tr(`剩余 ${100 - usedPct}%`, `${100 - usedPct}% left`);
  const quotaSubtext = isLoggedOut
    ? tr("登录态失效，请重新登录", "Session expired, please sign in again")
    : [acc.quotaDetail?.planValue, acc.quotaDetail?.planSubtext, usedPct !== null ? "" : acc.quotaText]
        .filter((s, i, arr) => Boolean(s) && s !== quotaHeadline && arr.indexOf(s) === i)
        .join(" · ");

  const pool = (state.proxyPools ?? []).find((p) => p.id === acc.proxyPoolId);
  const subNode = pool?.subscriptionNodes?.find((n) => n.id === acc.proxyPoolNodeId);
  const nodeDisplay = subNode?.name
    ? subNode.name
    : acc.proxyPoolNodeId?.startsWith("manual:")
      ? acc.proxyPoolNodeId.slice(7)
      : acc.proxyUrl
        ? acc.proxyUrl
        : pool
          ? tr("自动分配节点", "Auto node")
          : tr("直连 / 未指定", "Direct / unset");
  const safeAvatar = isSafeDisplayUrl(acc.avatarUrl) ? acc.avatarUrl! : "";

  return `
    <div class="ios-pushed-backdrop"></div>
    <div id="ios-account-profile-page" class="ios-pushed-page" data-ios-page-key="profile:${esc(acc.providerId)}:${esc(acc.uuid)}" role="dialog" aria-modal="true" aria-label="${esc(tr("账号资料", "Account Profile"))}">
      ${renderIosNavbar({
        title: tr("账号资料", "Account Profile"),
        backLabel: tr("返回", "Back"),
        backId: "ios-profile-back-btn",
        rightHtml: `<button id="ios-profile-edit-btn" class="ios-nav-btn" type="button" data-profile-provider="${esc(acc.providerId)}" data-profile-uuid="${esc(acc.uuid)}">${esc(tr("编辑", "Edit"))}</button>`,
        inlineFixed: true,
      })}
      <div class="ios-scroll ios-ms-scroll">
        <div class="ios-section">
          <div class="ios-group">
            <div class="profile-hero ${personalized ? "personalized" : ""}">
              ${personalized ? `<span class="profile-hero-watermark" aria-hidden="true">${providerLogoHtml}</span>` : ""}
              <div class="profile-hero-avatar">
                ${safeAvatar ? `<img src="${esc(safeAvatar)}" alt="" />` : esc(avatarText)}
              </div>
              <div class="profile-hero-body">
                <div class="profile-hero-name">${esc(acc.alias)}</div>
                <div class="profile-hero-meta">
                  ${personalized ? `<span class="profile-hero-pill">${esc(provider.shortName)}</span>` : `<span>${esc(provider.shortName)}</span>`}
                  <span>·</span>
                  <span class="profile-status-dot ${statusDotClass}"></span>
                  <span>${esc(statusLabel)}</span>
                </div>
                ${acc.accountEmail ? `<div class="profile-hero-email">${esc(acc.accountEmail)}</div>` : ""}
              </div>
            </div>
          </div>
        </div>

        <div class="ios-section">
          <div class="ios-section-header"><span>${esc(tr("额度与登录态", "Quota & Session"))}</span></div>
          <div class="ios-group">
            <div class="ios-row static no-icon">
              <div class="ios-row-body">
                <div class="ios-profile-quota-head">
                  <span class="ios-row-title">${esc(acc.quotaDetail?.planLabel || tr("当前额度", "Quota"))}</span>
                  <span class="tnum ios-profile-quota-val ${isLoggedOut ? "ios-status-err" : ""}">${esc(quotaHeadline)}</span>
                </div>
                ${quotaSubtext ? `<div class="profile-quota-sub tnum">${esc(quotaSubtext)}</div>` : ""}
                ${
                  usedPct !== null || isLoggedOut
                    ? `<div class="ios-progress-track ios-ms-progress-track">
                        <div class="ios-progress-fill ${barToneCls}" data-progress-pct="${isLoggedOut ? 100 : usedPct ?? 0}"></div>
                      </div>`
                    : ""
                }
              </div>
            </div>
            ${
              !isLoggedOut && acc.quotaDetail?.extraLabel
                ? `<div class="ios-row static no-icon profile-kv-row">
                    <span class="ios-row-title profile-kv-label">${esc(acc.quotaDetail.extraLabel)}</span>
                    <div class="profile-kv-value">
                      <span class="profile-detail-wrap tnum">${esc([acc.quotaDetail.extraValue, acc.quotaDetail.extraSubtext].filter(Boolean).join(" · "))}</span>
                    </div>
                  </div>`
                : ""
            }
            <div class="ios-row static no-icon profile-kv-row">
              <span class="ios-row-title profile-kv-label">${esc(tr("登录状态", "Session"))}</span>
              <div class="profile-kv-value">
                <span class="profile-detail-wrap tnum ${cookieToneCls}">${esc(isLoggedOut ? tr("登录态已失效，请重新登录", "Session expired, please sign in") : expiryFullText)}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="ios-section">
          <div class="ios-section-header"><span>${esc(tr("分组与网络", "Group & Network"))}</span></div>
          <div class="ios-group">
            <div class="ios-row static no-icon profile-kv-row">
              <span class="ios-row-title profile-kv-label">${esc(tr("所属分组", "Group"))}</span>
              <div class="profile-kv-value">
                <span class="profile-detail-wrap">${esc(acc.groupName?.trim() || tr("未分组", "Ungrouped"))}</span>
              </div>
            </div>
            ${
              proxySupports
                ? `<button id="ios-profile-proxy-btn" class="ios-row no-icon profile-kv-row" type="button" data-profile-provider="${esc(acc.providerId)}" data-profile-uuid="${esc(acc.uuid)}">
                    <span class="ios-row-title profile-kv-label">${esc(tr("代理出口", "Proxy Exit"))}</span>
                    <div class="profile-kv-value">
                      <span class="profile-detail-wrap">${esc(pool ? pool.name : tr("默认网络", "Default network"))}</span>
                      <span class="profile-detail-wrap ios-profile-node-sub">${esc(nodeDisplay)}</span>
                    </div>
                    ${IOS_ICONS.chevron}
                  </button>`
                : ""
            }
            ${
              acc.timezone
                ? `<div class="ios-row static no-icon profile-kv-row">
                    <span class="ios-row-title profile-kv-label">${esc(tr("时区", "Timezone"))}</span>
                    <div class="profile-kv-value"><span class="profile-detail-wrap tnum">${esc(acc.timezone)}</span></div>
                  </div>`
                : ""
            }
          </div>
        </div>

        <div class="ios-section">
          <div class="ios-section-header"><span>${esc(tr("账号操作", "Actions"))}</span></div>
          <div class="ios-group">
            <button id="ios-profile-refresh-quota-btn" class="ios-row" type="button" data-profile-provider="${esc(acc.providerId)}" data-profile-uuid="${esc(acc.uuid)}">
              <span class="ios-row-icon mono">${IOS_ICONS.refresh}</span>
              <span class="ios-row-body"><span class="ios-row-title">${esc(tr("刷新额度与状态", "Refresh Quota & Status"))}</span></span>
              ${IOS_ICONS.chevron}
            </button>
            <button id="ios-profile-relogin-btn" class="ios-row" type="button" data-profile-provider="${esc(acc.providerId)}" data-profile-uuid="${esc(acc.uuid)}">
              <span class="ios-row-icon mono">${IOS_ICONS.shield}</span>
              <span class="ios-row-body"><span class="ios-row-title">${esc(isLoggedOut ? tr("重新登录", "Sign In Again") : tr("打开网页 / 登录态", "Open Web Session"))}</span></span>
              ${IOS_ICONS.chevron}
            </button>
            ${
              supportsCookieCopy
                ? `<button id="ios-profile-copy-cookie-btn" class="ios-row" type="button" data-profile-provider="${esc(acc.providerId)}" data-profile-uuid="${esc(acc.uuid)}">
                    <span class="ios-row-icon mono">${IOS_ICONS.copy}</span>
                    <span class="ios-row-body"><span class="ios-row-title">${esc(tr("复制 Cookie", "Copy Cookie"))}</span></span>
                    ${IOS_ICONS.chevron}
                  </button>`
                : ""
            }
            <button id="ios-profile-remove-btn" class="ios-row ios-row-danger" type="button" data-profile-provider="${esc(acc.providerId)}" data-profile-uuid="${esc(acc.uuid)}">
              <span class="ios-row-icon mono">${IOS_ICONS.trash}</span>
              <span class="ios-row-body"><span class="ios-row-title">${esc(tr("移除账号", "Remove Account"))}</span></span>
            </button>
          </div>
        </div>
      </div>

      <div class="profile-bottom-bar">
        <div class="profile-action-row">
          <button id="ios-profile-message-btn" class="profile-action-btn profile-msg-btn" type="button" data-profile-provider="${esc(acc.providerId)}" data-profile-uuid="${esc(acc.uuid)}">
            ${IOS_ICONS.tabMessage}
            <span>${esc(tr("发消息", "Message"))}</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

export function renderIosMultiSelectPage(opts: {
  state: ManagerSnapshot;
  page: IosMultiSelectState;
  broadcastProviders: readonly ProviderId[];
  quotaUsedMode: boolean;
  english: boolean;
  localizeProviderShort: (p: ProviderInfo) => string;
  computeAvatarText: (acc: AccountRecord) => string;
  canSelectGroupAccount: (acc: AccountRecord) => boolean;
}): string {
  const {
    state,
    page,
    broadcastProviders,
    quotaUsedMode,
    english,
    localizeProviderShort,
    computeAvatarText,
    canSelectGroupAccount,
  } = opts;
  const tr = (zh: string, en: string) => (english ? en : zh);
  const isBatch = page.mode === "batch";
  const selectedSet = new Set(page.selected.map((s) => `${s.providerId}:${s.uuid}`));

  const groupNames = Array.from(
    new Set(state.accounts.map((a) => a.groupName?.trim()).filter((x): x is string => Boolean(x)))
  );
  const hasUngrouped = state.accounts.some((a) => !a.groupName?.trim());

  let configOverlayHtml = "";
  if (page.step === "config") {
    const selCount = page.selected.length;
    const minReq = 1;
    const canSubmit = selCount >= minReq && !page.batchSending;
    const previewMembers = page.selected.slice(0, 5).map((sel) => {
      if (sel.providerId === "api" || sel.providerId === "cli") {
        const ext = (state.externalAgents ?? []).find((e) => e.id === sel.uuid);
        return (ext?.name || "A").slice(0, 1).toUpperCase();
      }
      if (sel.providerId === "cue" && sel.uuid.includes("#")) {
        const [accUuid, roleUid] = sel.uuid.split("#", 2);
        const parentAcc = state.accounts.find((a) => a.providerId === "cue" && a.uuid === accUuid);
        const role = parentAcc?.cueAgents?.find((r) => r.agentUid === roleUid);
        if (role?.name) return role.name.slice(0, 1).toUpperCase();
      }
      const acc = state.accounts.find((a) => a.providerId === sel.providerId && a.uuid === sel.uuid);
      return acc ? computeAvatarText(acc) : sel.providerId.slice(0, 1).toUpperCase();
    });

    if (isBatch) {
      const prog = page.batchProgress;
      configOverlayHtml = `
        <div class="ios-pushed-backdrop"></div>
        <div id="ios-multiselect-config-page" class="ios-pushed-page" data-ios-page-key="ms-config:${page.mode}" role="dialog" aria-modal="true" aria-label="${esc(tr("一键群发", "Broadcast"))}">
          <div class="ios-navbar inline-fixed scrolled">
            <div class="ios-navbar-left">
              <button id="ios-ms-back-step-btn" class="ios-nav-btn back" type="button" ${page.batchSending ? "disabled" : ""}>${IOS_ICONS.back}<span>${esc(tr("选择账号", "Select"))}</span></button>
            </div>
            <div class="ios-navbar-title">${esc(tr("群发内容", "Compose Broadcast"))}</div>
            <div class="ios-navbar-right">
              <button id="ios-ms-commit-btn" class="ios-nav-pill-btn tnum" type="button" ${canSubmit ? "" : "disabled"}>${page.batchSending ? esc(tr("发送中…", "Sending…")) : esc(tr(`发送 (${selCount})`, `Send (${selCount})`))}</button>
            </div>
          </div>
          <div class="ios-scroll ios-ms-scroll" data-ios-dismiss-kb="1">
            <div class="ios-section">
              <div class="ios-section-header"><span>${esc(tr(`已选目标（${selCount} 个已登录账号）`, `${selCount} selected accounts`))}</span></div>
              <div class="ios-group">
                <button id="ios-ms-reopen-pick-btn" class="ios-row no-icon" type="button" ${page.batchSending ? "disabled" : ""}>
                  <div class="cg-preview-avatars">${previewMembers.map((t) => `<span class="cg-mini-av">${esc(t)}</span>`).join("")}</div>
                  <div class="ios-row-body ios-ms-preview-body">
                    <div class="ios-row-title">${esc(tr(`${selCount} 个已登录账号`, `${selCount} signed-in accounts`))}</div>
                    <div class="ios-row-sub">${esc(tr("返回可调整接收账号", "Go back to adjust recipients"))}</div>
                  </div>
                  ${IOS_ICONS.chevron}
                </button>
              </div>
            </div>
            <div class="ios-section">
              <div class="ios-section-header"><span>${esc(tr("消息内容", "Message"))}</span></div>
              <div class="ios-group ios-ms-input-card">
                <textarea id="ios-ms-batch-prompt" class="modal-textarea ios-ms-borderless-field" rows="5" placeholder="${esc(tr("留空默认发送：你好", "Leave blank to send: Hello"))}" ${page.batchSending ? "disabled" : ""}>${esc(page.batchPrompt)}</textarea>
              </div>
            </div>
            ${
              prog
                ? `<div class="ios-section">
                    <div class="ios-section-header"><span>${esc(tr("发送进度", "Progress"))}</span></div>
                    <div class="ios-group ios-ms-progress-card">
                      <div class="tnum ios-ms-progress-text">${
                        page.batchSending
                          ? esc(tr(`正在发送 ${prog.done}/${prog.total}（成功 ${prog.succeeded}，失败 ${prog.failed}）`, `Sending ${prog.done}/${prog.total} (${prog.succeeded} ok, ${prog.failed} failed)`))
                          : esc(tr(`已完成：成功 ${prog.succeeded} 个，失败 ${prog.failed} 个`, `Done: ${prog.succeeded} ok, ${prog.failed} failed`))
                      }</div>
                      <div class="ios-progress-track ios-ms-progress-track">
                        <div class="ios-progress-fill" data-progress-pct="${Math.round((prog.done / Math.max(1, prog.total)) * 100)}"></div>
                      </div>
                      ${
                        prog.errors.length > 0
                          ? `<div class="update-error-box ios-ms-error-pre">${esc(prog.errors.join("\n"))}</div>`
                          : ""
                      }
                    </div>
                  </div>`
                : ""
            }
          </div>
        </div>
      `;
    } else {
      const workflows: Array<{ id: GroupWorkflowMode; title: string; sub: string }> = [
        { id: "parallel", title: tr("并行回答", "Parallel"), sub: tr("所有成员同时独立回复，横向对比视角", "All members answer independently") },
        { id: "review", title: tr("交叉评审", "Cross-review"), sub: tr("先各自作答，再互相查漏补缺并汇总", "Answer then cross-review and summarize") },
        { id: "a2a_relay", title: tr("A2A 接力", "A2A Relay"), sub: tr("按顺序接力完善上一位输出", "Sequential relay across members") },
      ];
      configOverlayHtml = `
        <div class="ios-pushed-backdrop"></div>
        <div id="ios-multiselect-config-page" class="ios-pushed-page" data-ios-page-key="ms-config:${page.mode}" role="dialog" aria-modal="true" aria-label="${esc(tr("群聊设置", "Group Settings"))}">
          <div class="ios-navbar inline-fixed scrolled">
            <div class="ios-navbar-left">
              <button id="ios-ms-back-step-btn" class="ios-nav-btn back" type="button">${IOS_ICONS.back}<span>${esc(tr("选择成员", "Members"))}</span></button>
            </div>
            <div class="ios-navbar-title">${esc(tr("群聊设置", "Group Settings"))}</div>
            <div class="ios-navbar-right">
              <button id="ios-ms-commit-btn" class="ios-nav-pill-btn tnum" type="button" ${canSubmit ? "" : "disabled"}>${esc(tr(`完成 (${selCount})`, `Create (${selCount})`))}</button>
            </div>
          </div>
          <div class="ios-scroll ios-ms-scroll" data-ios-dismiss-kb="1">
            ${page.error ? `<div class="ios-section"><div class="update-error-box" role="alert">${esc(page.error)}</div></div>` : ""}
            <div class="ios-section">
              <div class="ios-section-header"><span>${esc(tr(`已选成员（${selCount} 位）`, `${selCount} selected members`))}</span></div>
              <div class="ios-group">
                <button id="ios-ms-reopen-pick-btn" class="ios-row no-icon" type="button">
                  <div class="cg-preview-avatars">${previewMembers.map((t) => `<span class="cg-mini-av">${esc(t)}</span>`).join("")}</div>
                  <div class="ios-row-body ios-ms-preview-body">
                    <div class="ios-row-title">${esc(tr(`${selCount} 位成员`, `${selCount} members`))}</div>
                    <div class="ios-row-sub">${esc(tr("返回可增减成员", "Go back to adjust members"))}</div>
                  </div>
                  ${IOS_ICONS.chevron}
                </button>
              </div>
            </div>
            <div class="ios-section">
              <div class="ios-section-header"><span>${esc(tr("群名称", "Group Name"))}</span></div>
              <div class="ios-group ios-ms-input-card">
                <input id="ios-ms-group-name" class="modal-input ios-ms-borderless-field" type="text" maxlength="32" value="${esc(page.groupName)}" placeholder="${esc(tr("选填，留空自动命名", "Optional, auto-named if empty"))}" />
              </div>
            </div>
            <div class="ios-section">
              <div class="ios-section-header"><span>${esc(tr("协作模式", "Collaboration Mode"))}</span></div>
              <div class="ios-group">
                ${workflows
                  .map(
                    (w) => `
                      <button class="ios-row no-icon" type="button" data-ios-ms-workflow="${w.id}">
                        <div class="ios-row-body">
                          <div class="ios-row-title">${esc(w.title)}</div>
                          <div class="ios-row-sub">${esc(w.sub)}</div>
                        </div>
                        ${page.workflowMode === w.id ? `<span class="ios-ms-check-icon">${IOS_ICONS.check}</span>` : ""}
                      </button>
                    `
                  )
                  .join("")}
              </div>
            </div>
          </div>
        </div>
      `;
    }
  }

  // Step 1: QQ-style multi-select contact picker
  const q = page.search.trim().toLowerCase();
  const sections = new Map<string, Array<{ providerId: ProviderId; uuid: string; title: string; sub: string; avatarText: string; avatarUrl: string | null }>>();
  let skippedLoggedOut = 0;

  for (const acc of state.accounts) {
    if (isBatch && !broadcastProviders.includes(acc.providerId)) continue;
    if (isBatch ? acc.authState !== "authenticated" : !canSelectGroupAccount(acc)) {
      skippedLoggedOut += 1;
      continue;
    }
    const gLabel = acc.groupName?.trim() || "__ungrouped__";
    if (page.groupFilter !== "__all__" && gLabel !== page.groupFilter) continue;
    const prov = state.providers.find((p) => p.id === acc.providerId);
    const provName = prov ? localizeProviderShort(prov) : acc.providerId;
    const hay = `${acc.alias} ${provName} ${acc.groupName || ""} ${acc.accountEmail || ""}`.toLowerCase();
    if (q && !hay.includes(q)) continue;

    const pct =
      typeof acc.quotaPercent === "number" && Number.isFinite(acc.quotaPercent)
        ? Math.max(0, Math.min(100, Math.round(acc.quotaPercent)))
        : null;
    const quotaTxt = pct === null ? (acc.quotaText || tr("额度未知", "Unknown")) : quotaUsedMode ? tr(`已用 ${pct}%`, `Used ${pct}%`) : tr(`剩余 ${100 - pct}%`, `${100 - pct}% left`);
    const list = sections.get(provName) ?? [];
    list.push({
      providerId: acc.providerId,
      uuid: acc.uuid,
      title: acc.alias,
      sub: `${acc.groupName?.trim() || tr("未分组", "Ungrouped")} · ${quotaTxt}`,
      avatarText: computeAvatarText(acc),
      avatarUrl: isSafeDisplayUrl(acc.avatarUrl) ? acc.avatarUrl : null,
    });
    if (!isBatch && acc.providerId === "cue") {
      for (const role of acc.cueAgents ?? []) {
        list.push({
          providerId: "cue", uuid: `${acc.uuid}#${role.agentUid}`,
          title: role.name, sub: acc.alias,
          avatarText: role.name.slice(0, 1).toUpperCase(), avatarUrl: null,
        });
      }
    }
    sections.set(provName, list);
  }

  if (!isBatch) {
    for (const ext of (state.externalAgents ?? []) as ExternalAgentRecord[]) {
      if (page.groupFilter !== "__all__") continue;
      const hay = `${ext.name} ${ext.model || ""} api cli`.toLowerCase();
      if (q && !hay.includes(q)) continue;
      const secName = tr("外部 API / CLI 成员", "External API / CLI");
      const list = sections.get(secName) ?? [];
      list.push({
        providerId: ext.kind === "openai_api" ? "api" : "cli",
        uuid: ext.id,
        title: ext.name,
        sub: `${ext.model || ext.kind}`,
        avatarText: (ext.name || "A").slice(0, 1).toUpperCase(),
        avatarUrl: isSafeDisplayUrl(ext.avatarUrl) ? (ext.avatarUrl ?? null) : null,
      });
      sections.set(secName, list);
    }
  }

  const selCount = page.selected.length;
  const minReq = 1;
  const canNext = selCount >= minReq;
  const chipLabels = [
    { id: "__all__", label: tr("全部分组", "All") },
    ...groupNames.map((g) => ({ id: g, label: g })),
    ...(hasUngrouped ? [{ id: "__ungrouped__", label: tr("未分组", "Ungrouped") }] : []),
  ];

  return `
    <div class="ios-pushed-backdrop"></div>
    <div id="ios-multiselect-page" class="ios-pushed-page" data-ios-page-key="ms-pick:${page.mode}" role="dialog" aria-modal="true" aria-label="${esc(isBatch ? tr("一键群发", "Broadcast") : tr("发起群聊", "New Group Chat"))}">
      <div class="ios-navbar inline-fixed scrolled">
        <div class="ios-navbar-left">
          <button id="ios-ms-cancel-btn" class="ios-nav-btn" type="button">${esc(tr("取消", "Cancel"))}</button>
        </div>
        <div class="ios-navbar-title">${esc(isBatch ? tr("一键群发", "Broadcast") : tr("发起群聊", "New Group Chat"))}</div>
        <div class="ios-navbar-right">
          <button id="ios-ms-next-btn" class="ios-nav-pill-btn tnum" type="button" ${canNext ? "" : "disabled"}>${selCount > 0 ? esc(tr(`下一步 (${selCount})`, `Next (${selCount})`)) : esc(tr("下一步", "Next"))}</button>
        </div>
      </div>

      <div class="ios-scroll ios-ms-pick-scroll" data-ios-dismiss-kb="1">
        ${page.error ? `<div class="ios-section"><div class="update-error-box" role="alert">${esc(page.error)}</div></div>` : ""}
        <div class="ios-search-wrap ios-ms-search-wrap">
          <div class="ios-search-box">
            ${IOS_ICONS.search}
            <input id="ios-ms-search" type="search" placeholder="${esc(tr("搜索已登录账号、平台或分组", "Search signed-in accounts"))}" value="${esc(page.search)}" />
            ${page.search ? `<button id="ios-ms-search-clear" class="ios-search-clear" type="button" aria-label="${esc(tr("清空", "Clear"))}">×</button>` : ""}
          </div>
        </div>
        ${
          chipLabels.length > 1
            ? `<div class="cg-filter-chips">
                ${chipLabels
                  .map(
                    (c) => `<button class="ios-chip ${page.groupFilter === c.id ? "active" : ""}" type="button" data-ios-ms-group="${esc(c.id)}">${esc(c.label)}</button>`
                  )
                  .join("")}
              </div>`
            : ""
        }
        ${
          sections.size === 0
            ? `<div class="ios-section"><div class="ios-group"><div class="ios-row static no-icon"><div class="ios-row-body ios-ms-empty-body"><div class="ios-row-title ios-ms-empty-title">${esc(tr("暂无可选已登录账号", "No matching signed-in accounts"))}</div><div class="ios-row-sub ios-ms-empty-sub">${esc(q ? tr("换个关键词试试", "Try a different search") : tr("请先前往「联系人」添加并登录账号", "Add and sign in to an account in Contacts first"))}</div></div></div></div></div>`
            : [...sections.entries()]
                .map(
                  ([secTitle, list]) => `
                    <div class="ios-section">
                      <div class="ios-section-header"><span>${esc(secTitle)} · ${list.length}</span></div>
                      <div class="ios-group">
                        ${list
                          .map((c) => {
                            const checked = selectedSet.has(`${c.providerId}:${c.uuid}`);
                            return `
                              <button class="ios-row no-icon" type="button" data-ios-ms-toggle-pid="${esc(c.providerId)}" data-ios-ms-toggle-uuid="${esc(c.uuid)}">
                                <span class="ios-check ${checked ? "checked" : ""}">${checked ? IOS_ICONS.check : ""}</span>
                                <span class="cg-avatar-dot">${c.avatarUrl ? `<img src="${esc(c.avatarUrl)}" alt="" />` : esc(c.avatarText)}</span>
                                <div class="ios-row-body">
                                  <div class="ios-row-title">${esc(c.title)}</div>
                                  <div class="ios-row-sub tnum">${esc(c.sub)}</div>
                                </div>
                              </button>
                            `;
                          })
                          .join("")}
                      </div>
                    </div>
                  `
                )
                .join("")
        }
        ${
          skippedLoggedOut > 0
            ? `<div class="ios-section-footer ios-ms-footer">${esc(tr(`已隐藏 ${skippedLoggedOut} 个未登录账号，登录后即可选择。`, `${skippedLoggedOut} signed-out accounts hidden.`))}</div>`
            : `<div class="ios-ms-spacer"></div>`
        }
      </div>
    </div>
    ${configOverlayHtml}
  `;
}

export function renderIosChatTrayPanel(opts: {
  open: boolean;
  mode: "direct" | "group";
  english: boolean;
}): string {
  if (!opts.open) return "";
  const tr = (zh: string, en: string) => (opts.english ? en : zh);
  const items: {action:string;label:string;icon:string}[] = [
    { action: "img", label: tr("图片", "Photos"), icon: IOS_ICONS.photo },
    { action: "file", label: tr("文件", "Files"), icon: IOS_ICONS.folder },
    { action: "template", label: tr("Prompt 模板", "Templates"), icon: IOS_ICONS.sparkles },
    { action: "note", label: tr("记入笔记", "Save Note"), icon: IOS_ICONS.note },
  ];
  if(opts.mode==="group"){
    items[2].label=tr("模板","Prompts");
    items[3].label=tr("笔记","Notes");
    items.push({action:"tasks",label:tr("任务","Tasks"),icon:iosFilterActions});
  }
  return `
    <div class="chat-tray-panel" role="region" aria-label="${esc(tr("聊天功能面板", "Chat tools"))}">
      ${items
        .map(
          (it) => `
            <button class="chat-tray-item" type="button" data-ios-tray-action="${it.action}" data-ios-tray-mode="${opts.mode}">
              <span class="chat-tray-icon">${it.icon}</span>
              <span class="chat-tray-label">${esc(it.label)}</span>
            </button>
          `
        )
        .join("")}
    </div>
  `;
}

function collectRealMedia(messages: GroupChatMessage[]): {
  images: Array<GroupMediaAttachment & { sender: string; ts: number }>;
  files: Array<GroupMediaAttachment & { sender: string; ts: number }>;
} {
  const images: Array<GroupMediaAttachment & { sender: string; ts: number }> = [];
  const files: Array<GroupMediaAttachment & { sender: string; ts: number }> = [];
  for (const m of messages) {
    const sender = m.role === "user" ? "我" : m.senderName || "AI";
    for (const att of m.media ?? []) {
      const item = { ...att, sender, ts: m.createdAtMs };
      if (isImageAttachment(att)) images.push(item);
      else files.push(item);
    }
  }
  return { images, files };
}

export type IosDirectChatSettingsMeta = {
  displayName: string;
  providerLabel: string;
  avatarHtml: string;
  isExternal: boolean;
  isLocalBrain?: boolean;
  isRemoteHost?: boolean;
  canSwitchWebView: boolean;
  isCue: boolean;
  isDot: boolean;
  isGemini: boolean;
  isXiaodou: boolean;
  supportsLogout: boolean;
  archivedTopicsCount: number;
  hasMessages: boolean;
  canNewTopic: boolean;
  isAuthenticated: boolean;
  statusText: string;
  busy?: boolean;
};

export function renderIosChatSettingsConfirmSheet(opts: {
  state: ManagerSnapshot;
  mode: "group" | "direct";
  key: string;
  confirmAction?: "new-topic" | "clear" | "delete" | "logout" | null;
  directMeta?: {
    displayName?: string;
    supportsLogout?: boolean;
  };
  english: boolean;
}): string {
  const { state, mode, key, confirmAction, directMeta, english } = opts;
  if (!confirmAction) return "";
  const tr = (zh: string, en: string) => (english ? en : zh);
  const isGroup = mode === "group";
  const grp: GroupChatRecord | undefined = isGroup
    ? state.groupChats.find((g) => g.id === key)
    : undefined;
  const [pid, uuid] = isGroup ? ["", ""] : key.split(":");
  const acc = !isGroup
    ? state.accounts.find((a) => a.providerId === pid && a.uuid === uuid)
    : undefined;
  const dmDisplayName = directMeta?.displayName || acc?.alias || pid;
  const dmSupportsLogout =
    directMeta?.supportsLogout ?? (pid === "cue" || pid === "xiaodou" || pid === "dot" || pid === "gemini");

  if (confirmAction === "new-topic" && isGroup) {
    return `
      <div class="ios-as-backdrop" data-ios-as-backdrop="1" data-ios-as-dismissable="1">
        <div class="ios-as-card">
          <div class="ios-as-head">
            <div class="ios-as-title">${esc(tr("开启新话题", "Start New Topic"))}</div>
            <div class="ios-as-msg">${esc(tr("选择新话题对共享上下文与历史消息的处理方式", "Choose how to handle shared context and messages"))}</div>
          </div>
          <button id="ios-cs-nt-keep-btn" class="ios-as-btn" type="button">${esc(tr("保留共享上下文", "Keep Shared Context"))}</button>
          <button id="ios-cs-nt-clean-btn" class="ios-as-btn destructive" type="button">${esc(tr("全部清空并开新话题", "Clear All & Start Fresh"))}</button>
        </div>
        <div class="ios-as-card">
          <button id="ios-cs-as-cancel-btn" class="ios-as-btn cancel" type="button">${esc(tr("取消", "Cancel"))}</button>
        </div>
      </div>
    `;
  }
  if (confirmAction === "clear") {
    return `
      <div class="ios-as-backdrop" data-ios-as-backdrop="1">
        <div class="ios-as-card">
          <div class="ios-as-head">
            <div class="ios-as-title">${esc(isGroup ? tr("清空群聊记录", "Clear Group Messages") : tr("清空聊天记录", "Clear Messages"))}</div>
            <div class="ios-as-msg">${esc(tr("清空后本地对话记录将无法恢复，群成员与知识库不受影响。", "Local messages will be permanently removed. Members and knowledge base remain intact."))}</div>
          </div>
          <button id="ios-cs-clear-confirm-btn" class="ios-as-btn destructive" type="button">${esc(tr("确认清空", "Clear Messages"))}</button>
        </div>
        <div class="ios-as-card">
          <button id="ios-cs-as-cancel-btn" class="ios-as-btn cancel" type="button">${esc(tr("取消", "Cancel"))}</button>
        </div>
      </div>
    `;
  }
  if (confirmAction === "delete" && isGroup && grp) {
    return `
      <div class="ios-as-backdrop" data-ios-as-backdrop="1">
        <div class="ios-as-card">
          <div class="ios-as-head">
            <div class="ios-as-title">${esc(tr("删除群聊", "Delete Group"))}</div>
            <div class="ios-as-msg">${esc(tr(`确认删除「${grp.name}」？删除后将移除该群聊及其本地记录，账号本身不受影响。`, `Delete "${grp.name}"? Local messages will be removed; accounts are unaffected.`))}</div>
          </div>
          <button id="ios-cs-delete-confirm-btn" class="ios-as-btn destructive" type="button">${esc(tr("删除群聊", "Delete Group"))}</button>
        </div>
        <div class="ios-as-card">
          <button id="ios-cs-as-cancel-btn" class="ios-as-btn cancel" type="button">${esc(tr("取消", "Cancel"))}</button>
        </div>
      </div>
    `;
  }
  if (confirmAction === "logout" && !isGroup && dmSupportsLogout) {
    return `
      <div class="ios-as-backdrop" data-ios-as-backdrop="1">
        <div class="ios-as-card">
          <div class="ios-as-head">
            <div class="ios-as-title">${esc(tr("退出当前账号", "Sign Out of Account"))}</div>
            <div class="ios-as-msg">${esc(tr(`确认退出「${dmDisplayName}」？本地授权凭证将被清除，需重新登录后才能继续对话。`, `Sign out of "${dmDisplayName}"? Local credentials will be cleared until you sign in again.`))}</div>
          </div>
          <button id="ios-cs-logout-confirm-btn" class="ios-as-btn destructive" type="button">${esc(tr("确认退出", "Sign Out"))}</button>
        </div>
        <div class="ios-as-card">
          <button id="ios-cs-as-cancel-btn" class="ios-as-btn cancel" type="button">${esc(tr("取消", "Cancel"))}</button>
        </div>
      </div>
    `;
  }
  return "";
}

export function renderIosChatSettingsPage(opts: {
  state: ManagerSnapshot;
  mode: "direct" | "group";
  key: string;
  pinned: boolean;
  english: boolean;
  canPinRound?: boolean;
  sharedFilesCount?: number;
  knowledgeCount?: number;
  memberAvatarGridHtml?: string;
  directMeta?: IosDirectChatSettingsMeta;
  confirmAction?: "new-topic" | "clear" | "delete" | "logout" | null;
  omitConfirmOverlay?: boolean;
}): string {
  const {
    state,
    mode,
    key,
    pinned,
    english,
    canPinRound = false,
    sharedFilesCount = 0,
    knowledgeCount = 0,
    memberAvatarGridHtml = "",
    directMeta,
    confirmAction = null,
  } = opts;
  const tr = (zh: string, en: string) => (english ? en : zh);
  const isGroup = mode === "group";
  const grp: GroupChatRecord | undefined = isGroup
    ? state.groupChats.find((g) => g.id === key)
    : undefined;
  const [pid, uuid] = isGroup ? ["", ""] : key.split(":");
  const acc = !isGroup
    ? state.accounts.find((a) => a.providerId === pid && a.uuid === uuid)
    : undefined;
  const directRec = !isGroup
    ? (state.cueDirectChats ?? []).find(
        (c) => (c.providerId ?? "cue") === pid && c.accountUuid === uuid
      )
    : undefined;
  const messages = isGroup ? (grp?.messages ?? []) : (directRec?.messages ?? []);
  const { images, files } = collectRealMedia(messages);
  const previewStrip = images.length
    ? `<span class="chat-media-strip">${images
        .slice(0, 3)
        .map((im) =>
          isSafeDisplayUrl(im.url)
            ? `<img class="chat-media-mini" src="${esc(im.url)}" alt="" />`
            : `<span class="chat-media-mini">${esc(tr("图", "I"))}</span>`
        )
        .join("")}</span>`
    : "";

  const title = isGroup ? tr("群聊设置", "Group Settings") : tr("聊天设置", "Chat Settings");
  const dmDisplayName = directMeta?.displayName || acc?.alias || pid;
  const dmIsExternal = directMeta?.isExternal ?? (pid === "api" || pid === "cli");
  const dmIsAuthenticated = directMeta?.isAuthenticated ?? acc?.authState === "authenticated";
  const dmStatusText =
    directMeta?.statusText ||
    (dmIsExternal
      ? tr("直连成员", "Direct Agent")
      : dmIsAuthenticated
        ? tr("已登录", "Signed in")
        : tr("未登录", "Signed out"));
  const dmProviderLabel = directMeta?.providerLabel || pid;
  const dmCanNewTopic =
    directMeta?.canNewTopic ?? (messages.length > 0 || Boolean(directRec?.threadUrl));
  const dmArchivedCount = directMeta?.archivedTopicsCount ?? (directRec?.archivedTopics?.length ?? 0);
  const dmBusy = Boolean(directMeta?.busy);
  const dmSupportsLogout =
    directMeta?.supportsLogout ?? (pid === "cue" || pid === "xiaodou" || pid === "dot" || pid === "gemini");

  let confirmOverlayHtml = "";
  if (confirmAction && !opts.omitConfirmOverlay) {
    confirmOverlayHtml = renderIosChatSettingsConfirmSheet({
      state,
      mode,
      key,
      confirmAction,
      directMeta,
      english,
    });
  }

  if (grp) {
    const row=(id:string,icon:string,text:string,detail="",disabled=false)=>`
      <button type="button" class="ios-row" id="${id}" ${disabled?"disabled":""}>
        <span class="ios-row-icon mono">${icon}</span><span class="ios-row-body"><span class="ios-row-title">${esc(text)}</span></span>
        ${detail?`<span class="ios-row-detail">${esc(detail)}</span>`:""}${IOS_ICONS.chevron}
      </button>`;
    const workflow=grp.workflowMode==="review"?tr("交叉评审","Review"):grp.workflowMode==="a2a_relay"?tr("A2A 接力","Relay"):grp.workflowMode==="commander"?tr("指挥官","Commander"):tr("并行回答","Parallel");
    return `<div class="ios-pushed-backdrop"></div>
      <div id="ios-chat-settings-page" class="ios-pushed-page im-info" data-ios-page-key="chat-settings:group:${esc(key)}" role="dialog" aria-modal="true" aria-label="${esc(tr("群聊信息","Group info"))}">
        ${renderIosRoomNavbar({
          title: tr("群聊信息", "Group info"),
          backLabel: tr("返回群聊", "Back to group"),
          backId: "ios-chat-settings-back-btn",
          rightHtml: `<button class="im-room-action" type="button" id="ios-cs-edit-group-btn" data-cs-group-id="${esc(key)}">${esc(tr("编辑", "Edit"))}</button>`,
        })}
        <div class="ios-scroll">
          <div class="im-profile">${memberAvatarGridHtml}<strong>${esc(grp.name)}</strong>
            <span>${grp.members.length} ${esc(tr("位成员","members"))}</span>
          </div>
          <div class="ios-section"><div class="ios-group">
            ${row("im-history",IOS_ICONS.search,tr("查找聊天记录","Search messages"))}
            <div class="ios-row static"><span class="ios-row-icon mono">${iosPin}</span>
              <div class="ios-row-body"><div class="ios-row-title">${esc(tr("置顶聊天","Pin chat"))}</div></div>
              <button type="button" id="ios-cs-pin-toggle" class="ios-switch ${pinned?"on":""}" role="switch" aria-label="${esc(tr("置顶聊天","Pin chat"))}" aria-checked="${pinned}"></button>
            </div>
          </div></div>
          <div class="ios-section">
            <div class="ios-section-header">${esc(tr("群协作","Collaboration"))}</div>
            <div class="ios-group">
              ${row("im-collab",IOS_ICONS.users,tr("协作模式","Mode"),workflow)}
              ${row("im-tasks",iosFilterActions,tr("协作任务","Tasks"))}
              ${row("ios-cs-files-btn",IOS_ICONS.folder,tr("群文件","Group files"),sharedFilesCount?String(sharedFilesCount):"")}
              ${row("ios-cs-knowledge-btn",IOS_ICONS.note,tr("群知识库与技能","Knowledge & skills"),knowledgeCount?String(knowledgeCount):"")}
            </div>
          </div>
          <div class="ios-section"><div class="ios-section-header">${esc(tr("会话管理","Conversation"))}</div>
            <div class="ios-group">
              ${row("ios-cs-new-topic-btn",IOS_ICONS.plus,tr("开启新话题","New topic"))}
              ${canPinRound ? row("ios-cs-pin-round-btn",IOS_ICONS.sparkles,tr("保存本轮结论","Save conclusion")) : ""}
              ${row("ios-cs-export-md-btn",IOS_ICONS.fileLock,tr("导出 Markdown","Export Markdown"),"",!messages.length)}
            </div>
          </div>
          <div class="ios-section"><div class="ios-group">
            <button id="ios-cs-clear-btn" class="ios-row no-icon ios-row-danger" type="button" ${!messages.length?"disabled":""}>${esc(tr("清空聊天记录","Clear messages"))}</button>
            <button id="ios-cs-delete-group-btn" class="ios-row no-icon ios-row-danger" type="button">${esc(tr("删除群聊","Delete group"))}</button>
          </div></div>
        </div>${confirmOverlayHtml}
      </div>`;
  }
  const directRow = (
    id: string,
    icon: string,
    text: string,
    optsRow?: { sub?: string; detail?: string; disabled?: boolean; danger?: boolean; noChevron?: boolean }
  ) => `
    <button id="${id}" class="ios-row ${optsRow?.danger ? "ios-row-danger" : ""}" type="button" ${optsRow?.disabled ? "disabled" : ""}>
      <span class="ios-row-icon mono">${icon}</span>
      <div class="ios-row-body">
        <div class="ios-row-title">${esc(text)}</div>
        ${optsRow?.sub ? `<div class="ios-row-sub">${esc(optsRow.sub)}</div>` : ""}
      </div>
      ${optsRow?.detail ? `<span class="ios-row-detail tnum">${esc(optsRow.detail)}</span>` : ""}
      ${optsRow?.noChevron ? "" : IOS_ICONS.chevron}
    </button>`;

  const showAuthSection =
    !dmIsExternal && (Boolean(directMeta?.isCue) || Boolean(directMeta?.isDot) || Boolean(directMeta?.isGemini));

  return `
    <div class="ios-pushed-backdrop"></div>
    <div id="ios-chat-settings-page" class="ios-pushed-page im-info" data-ios-page-key="chat-settings:${mode}:${esc(key)}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      ${renderIosRoomNavbar({
        title,
        backLabel: tr("返回", "Back"),
        backId: "ios-chat-settings-back-btn",
      })}
      <div class="ios-scroll ios-ms-scroll">
        <div class="ios-section">
          <div class="ios-group">
            ${
              !dmIsExternal && acc
                ? `<button id="ios-cs-open-profile-btn" class="ios-row" type="button" data-cs-pid="${esc(acc.providerId)}" data-cs-uuid="${esc(acc.uuid)}">
                    <span class="ios-cs-profile-av">${directMeta?.avatarHtml || ""}</span>
                    <div class="ios-row-body">
                      <div class="ios-row-title">${esc(dmDisplayName)}</div>
                      <div class="ios-row-sub">${esc(`${dmProviderLabel} · ${dmStatusText}`)}</div>
                    </div>
                    <span class="ios-row-detail">${esc(tr("账号资料", "Profile"))}</span>
                    ${IOS_ICONS.chevron}
                  </button>
                  ${
                    dmIsAuthenticated
                      ? `<button id="ios-cs-start-group-btn" class="ios-row" type="button" data-cs-pid="${esc(acc.providerId)}" data-cs-uuid="${esc(acc.uuid)}">
                          <span class="ios-row-icon mono">${IOS_ICONS.plus}</span>
                          <div class="ios-row-body">
                            <div class="ios-row-title">${esc(tr("发起群聊", "Start Group Chat"))}</div>
                            <div class="ios-row-sub">${esc(tr("保留当前账号并添加其他已登录账号", "Add more signed-in accounts"))}</div>
                          </div>
                          ${IOS_ICONS.chevron}
                        </button>`
                      : ""
                  }`
                : `<div class="ios-row static">
                    <span class="ios-cs-profile-av">${directMeta?.avatarHtml || ""}</span>
                    <div class="ios-row-body">
                      <div class="ios-row-title">${esc(dmDisplayName)}</div>
                      <div class="ios-row-sub">${esc(`${dmProviderLabel} · ${dmStatusText}`)}</div>
                    </div>
                  </div>`
            }
          </div>
        </div>

        <div class="ios-section">
          <div class="ios-section-header"><span>${esc(tr("会话工具", "Tools"))}</span></div>
          <div class="ios-group">
            ${directRow("ios-cs-direct-search-btn", IOS_ICONS.search, tr("查找聊天记录", "Search Messages"))}
            ${directRow("ios-cs-direct-new-topic-btn", IOS_ICONS.plus, tr("开启新对话", "New Conversation"), {
              sub: tr("归档当前对话并开始新话题", "Archive current chat and start fresh"),
              disabled: !dmCanNewTopic || dmBusy,
            })}
            ${
              dmArchivedCount > 0
                ? directRow("ios-cs-direct-topics-btn", IOS_ICONS.clock, tr("历史话题", "Past Topics"), {
                    detail: tr(`${dmArchivedCount} 个`, `${dmArchivedCount}`),
                  })
                : ""
            }
            ${directRow("ios-cs-direct-export-btn", IOS_ICONS.fileLock, tr("导出 Markdown", "Export Markdown"), {
              disabled: messages.length === 0,
            })}
          </div>
        </div>

        <div class="ios-section">
          <div class="ios-section-header"><span>${esc(tr("聊天内容", "Shared Media"))}</span></div>
          <div class="ios-group">
            <button class="ios-row" type="button" data-ios-open-chat-media="images" data-ios-cm-mode="${mode}" data-ios-cm-key="${esc(key)}">
              <span class="ios-row-icon mono">${IOS_ICONS.photo}</span>
              <span class="ios-row-body"><span class="ios-row-title">${esc(tr("图片", "Images"))}</span></span>
              ${previewStrip}
              <span class="ios-row-detail tnum">${images.length ? esc(tr(`${images.length} 张`, `${images.length}`)) : esc(tr("暂无", "None"))}</span>
              ${IOS_ICONS.chevron}
            </button>
            <button class="ios-row" type="button" data-ios-open-chat-media="files" data-ios-cm-mode="${mode}" data-ios-cm-key="${esc(key)}">
              <span class="ios-row-icon mono">${IOS_ICONS.folder}</span>
              <span class="ios-row-body"><span class="ios-row-title">${esc(tr("文件", "Files"))}</span></span>
              <span class="ios-row-detail tnum">${files.length ? esc(tr(`${files.length} 份`, `${files.length}`)) : esc(tr("暂无", "None"))}</span>
              ${IOS_ICONS.chevron}
            </button>
          </div>
        </div>

        <div class="ios-section">
          <div class="ios-section-header"><span>${esc(tr("会话设置", "Conversation"))}</span></div>
          <div class="ios-group">
            <div class="ios-row static no-icon">
              <div class="ios-row-body"><div class="ios-row-title">${esc(tr("设为置顶", "Pin Conversation"))}</div></div>
              <button id="ios-cs-pin-toggle" class="ios-switch ${pinned ? "on" : ""}" role="switch" aria-checked="${pinned}" type="button"></button>
            </div>
            ${
              !dmIsExternal
                ? directRow("ios-cs-direct-refresh-btn", IOS_ICONS.refresh, tr("刷新状态与额度", "Refresh Status & Quota"), {
                    disabled: dmBusy,
                    noChevron: true,
                  })
                : ""
            }
            ${
              directMeta?.canSwitchWebView
                ? directRow("ios-cs-direct-webview-btn", IOS_ICONS.globe, tr("切换为网页模式", "Switch to Web View"), {
                    sub: tr("使用隔离网页处理授权确认或完整功能", "Use isolated web view for full features"),
                    disabled: dmBusy,
                  })
                : ""
            }
            ${
              !directMeta?.isRemoteHost
                ? directRow(
                    "ios-cs-direct-edit-btn",
                    IOS_ICONS.sliders,
                    dmIsExternal ? tr("接口与模型配置", "API / CLI Configuration") : tr("出口节点与账号配置", "Proxy & Account Settings"),
                    {
                      sub: dmIsExternal
                        ? tr("修改地址、模型、头像或本地命令", "Edit endpoint, model, avatar, or CLI")
                        : tr("代理池、Cookie 状态与分组", "Proxy pool, cookies, and group"),
                      disabled: dmBusy,
                    }
                  )
                : ""
            }
          </div>
        </div>

        ${
          showAuthSection
            ? `<div class="ios-section">
                <div class="ios-section-header"><span>${esc(tr("授权与登录", "Authorization"))}</span></div>
                <div class="ios-group">
                  ${
                    directMeta?.isCue
                      ? `${directRow("ios-cs-direct-cue-login-btn", IOS_ICONS.shield, tr("重新授权登录", "Re-authorize Sign In"), { disabled: dmBusy })}
                         ${directRow("ios-cs-direct-cue-paste-btn", IOS_ICONS.copy, tr("粘贴 Token / Cookie", "Paste Token / Cookie"), { disabled: dmBusy })}`
                      : ""
                  }
                  ${
                    directMeta?.isDot
                      ? `${directRow("ios-cs-direct-dot-login-btn", IOS_ICONS.shield, tr("重新授权登录", "Re-authorize Sign In"), { disabled: dmBusy })}
                         ${directRow("ios-cs-direct-dot-paste-btn", IOS_ICONS.copy, tr("粘贴回调 / Token", "Paste Callback / Token"), { disabled: dmBusy })}`
                      : ""
                  }
                  ${
                    directMeta?.isGemini
                      ? `${directRow("ios-cs-direct-gemini-open-btn", IOS_ICONS.globe, tr("在外部浏览器打开", "Open in Browser"), { disabled: dmBusy })}
                         ${directRow("ios-cs-direct-gemini-paste-btn", IOS_ICONS.copy, tr("导入 / 更新 Cookie", "Import / Update Cookie"), { disabled: dmBusy })}`
                      : ""
                  }
                </div>
              </div>`
            : ""
        }

        <div class="ios-section">
          <div class="ios-group">
            <button id="ios-cs-clear-btn" class="ios-row no-icon ios-row-danger" type="button" ${messages.length === 0 ? "disabled" : ""}>
              <div class="ios-row-body"><div class="ios-row-title">${esc(tr("清空聊天记录", "Clear Messages"))}</div></div>
              <span class="ios-row-detail tnum">${messages.length}</span>
            </button>
            ${
              dmSupportsLogout
                ? `<button id="ios-cs-direct-logout-btn" class="ios-row no-icon ios-row-danger" type="button" ${dmBusy ? "disabled" : ""}>
                    <div class="ios-row-body"><div class="ios-row-title">${esc(tr("退出当前账号", "Sign Out of Account"))}</div></div>
                  </button>`
                : ""
            }
          </div>
        </div>
      </div>
      ${confirmOverlayHtml}
    </div>
  `;
}

export function renderIosDirectTopicsPage(opts: {
  key: string;
  activeTitle: string;
  activeCount: number;
  topics: Array<{ id: string; title: string; count: number; timeLabel: string }>;
  english: boolean;
  busy?: boolean;
}): string {
  const { key, activeTitle, activeCount, topics, english, busy = false } = opts;
  const tr = (zh: string, en: string) => (english ? en : zh);
  return `
    <div class="ios-pushed-backdrop ios-direct-topics-backdrop"></div>
    <div id="ios-direct-topics-page" class="ios-pushed-page" data-ios-page-key="direct-topics:${esc(key)}" role="dialog" aria-modal="true" aria-label="${esc(tr("历史话题", "Past Topics"))}">
      ${renderIosRoomNavbar({
        title: tr("历史话题", "Past Topics"),
        backLabel: tr("返回聊天设置", "Back to Chat Settings"),
        backId: "ios-direct-topics-back-btn",
        disabled: busy,
      })}
      <div class="ios-scroll ios-ms-scroll">
        <div class="ios-section">
          <div class="ios-section-header"><span>${esc(tr("当前对话", "Current Topic"))}</span></div>
          <div class="ios-group">
            <div class="ios-row static no-icon">
              <div class="ios-row-body">
                <div class="ios-row-title">${esc(activeTitle)}</div>
                <div class="ios-row-sub tnum">${esc(tr(`进行中 · ${activeCount} 条消息`, `Active · ${activeCount} messages`))}</div>
              </div>
              ${
                activeCount > 0
                  ? `<button class="ios-diag-link-btn ios-topic-del-btn" data-ios-delete-topic-id="__current__" type="button" ${busy ? "disabled" : ""}>${esc(tr("清空", "Clear"))}</button>`
                  : ""
              }
            </div>
          </div>
        </div>
        <div class="ios-section">
          <div class="ios-section-header"><span>${esc(tr(`已归档话题（${topics.length}）`, `Archived Topics (${topics.length})`))}</span></div>
          <div class="ios-group">
            ${
              topics.length > 0
                ? topics
                    .map(
                      (tp) => `
                        <div class="ios-row no-icon ios-topic-row">
                          <button class="ios-topic-pick-btn" data-ios-switch-topic-id="${esc(tp.id)}" type="button" ${busy ? "disabled" : ""}>
                            <div class="ios-row-title">${esc(tp.title)}</div>
                            <div class="ios-row-sub tnum">${esc(tr(`${tp.timeLabel} · ${tp.count} 条消息`, `${tp.timeLabel} · ${tp.count} messages`))}</div>
                          </button>
                          <button class="ios-topic-del-btn" data-ios-delete-topic-id="${esc(tp.id)}" type="button" aria-label="${esc(tr("删除话题", "Delete topic"))}" ${busy ? "disabled" : ""}>${IOS_ICONS.trash}</button>
                        </div>
                      `
                    )
                    .join("")
                : `<div class="ios-row static no-icon"><div class="ios-row-body ios-ms-empty-body"><div class="ios-row-title ios-ms-empty-title">${esc(tr("暂无历史话题", "No archived topics"))}</div></div></div>`
            }
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderIosChatMediaPage(opts: {
  state: ManagerSnapshot;
  mode: "direct" | "group";
  key: string;
  tab: "images" | "files";
  english: boolean;
}): string {
  const { state, mode, key, tab, english } = opts;
  const tr = (zh: string, en: string) => (english ? en : zh);
  const isGroup = mode === "group";
  const grp = isGroup ? state.groupChats.find((g) => g.id === key) : undefined;
  const [pid, uuid] = isGroup ? ["", ""] : key.split(":");
  const directRec = !isGroup
    ? (state.cueDirectChats ?? []).find(
        (c) => (c.providerId ?? "cue") === pid && c.accountUuid === uuid
      )
    : undefined;
  const { images, files } = collectRealMedia(isGroup ? (grp?.messages ?? []) : (directRec?.messages ?? []));

  return `
    <div class="ios-pushed-backdrop"></div>
    <div id="ios-chat-media-page" class="ios-pushed-page" data-ios-page-key="chat-media:${mode}:${esc(key)}" role="dialog" aria-modal="true" aria-label="${esc(tr("图片与文件", "Images & Files"))}">
      ${renderIosRoomNavbar({
        title: tr("图片与文件", "Images & Files"),
        backLabel: isGroup ? tr("返回群聊信息", "Back to Group Info") : tr("返回聊天设置", "Back to Chat Settings"),
        backId: "ios-chat-media-back-btn",
      })}
      <div class="ios-scroll ios-ms-pick-scroll">
        <div class="ios-media-seg-wrap">
          <div class="ios-segmented">
            <button class="${tab === "images" ? "active" : ""}" type="button" data-ios-cm-tab="images">${esc(tr(`图片（${images.length}）`, `Images (${images.length})`))}</button>
            <button class="${tab === "files" ? "active" : ""}" type="button" data-ios-cm-tab="files">${esc(tr(`文件（${files.length}）`, `Files (${files.length})`))}</button>
          </div>
        </div>
        ${
          tab === "images"
            ? images.length > 0
              ? `<div class="chat-media-grid">
                  ${images
                    .map(
                      (im) => `
                        <button class="chat-media-tile" type="button" data-ios-open-media-url="${esc(im.url)}" data-ios-media-name="${esc(im.name || tr("图片", "Image"))}">
                          ${isSafeDisplayUrl(im.url) ? `<img src="${esc(im.url)}" alt="${esc(im.name || "")}" />` : ""}
                          <span class="chat-media-tile-name">${esc(im.name || tr("图片", "Image"))}</span>
                        </button>
                      `
                    )
                    .join("")}
                </div>`
              : `<div class="ios-section"><div class="ios-group"><div class="ios-row static no-icon"><div class="ios-row-body ios-ms-empty-body"><div class="ios-row-title ios-ms-empty-title">${esc(tr("当前会话暂无图片", "No images in this chat"))}</div><div class="ios-row-sub ios-ms-empty-sub">${esc(tr("通过聊天输入框旁「+」发送图片后将自动汇总于此", "Images sent from this chat will appear here"))}</div></div></div></div></div>`
            : files.length > 0
              ? `<div class="ios-section">
                  <div class="ios-group">
                    ${files
                      .map((f) => {
                        const sz = formatBytes(f.sizeBytes);
                        return `
                          <button class="ios-row no-icon" type="button" data-ios-open-media-url="${esc(f.url)}" data-ios-media-name="${esc(f.name || tr("文件", "File"))}">
                            <span class="chat-file-badge">${esc(fileExtBadge(f))}</span>
                            <div class="ios-row-body">
                              <div class="ios-row-title">${esc(f.name || tr("未命名文件", "Unnamed file"))}</div>
                              <div class="ios-row-sub tnum">${esc([sz, f.sender].filter(Boolean).join(" · "))}</div>
                            </div>
                            ${IOS_ICONS.chevron}
                          </button>
                        `;
                      })
                      .join("")}
                  </div>
                </div>`
              : `<div class="ios-section"><div class="ios-group"><div class="ios-row static no-icon"><div class="ios-row-body ios-ms-empty-body"><div class="ios-row-title ios-ms-empty-title">${esc(tr("当前会话暂无文件", "No files in this chat"))}</div><div class="ios-row-sub ios-ms-empty-sub">${esc(tr("通过聊天输入框旁「+」发送文件后将自动汇总于此", "Files sent from this chat will appear here"))}</div></div></div></div></div>`
        }
      </div>
    </div>
  `;
}
