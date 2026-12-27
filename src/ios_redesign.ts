// iOS native visual, gesture, and navigation helpers matching the confirmed
// Gemini final design draft. Zero mock data, zero IPC side effects.

export function isIosPlatform(platform: string | undefined): boolean {
  return platform === "ios";
}

export const IOS_FONT_PRESETS = [
  { id: "compact", labelKey: "紧凑", pct: 92, scale: 0.92 },
  { id: "standard", labelKey: "标准", pct: 100, scale: 1 },
  { id: "large", labelKey: "较大", pct: 115, scale: 1.15 },
  { id: "xlarge", labelKey: "特大", pct: 130, scale: 1.3 },
  { id: "ax", labelKey: "无障碍", pct: 148, scale: 1.48 },
] as const;

export const IOS_ACCENT_PRESETS = [
  { color: "#007AFF", labelZh: "系统蓝", labelEn: "Blue", cls: "ios-sw-blue" },
  { color: "#5856D6", labelZh: "靛紫", labelEn: "Indigo", cls: "ios-sw-indigo" },
  { color: "#0D9488", labelZh: "青碧", labelEn: "Teal", cls: "ios-sw-teal" },
  { color: "#34C759", labelZh: "森绿", labelEn: "Green", cls: "ios-sw-green" },
  { color: "#FF9500", labelZh: "琥珀", labelEn: "Orange", cls: "ios-sw-orange" },
  { color: "#FF2D55", labelZh: "玫红", labelEn: "Pink", cls: "ios-sw-pink" },
] as const;

export interface IosTimezonePreset {
  labelZh: string;
  labelEn: string;
  shortZh: string;
  shortEn: string;
  offset: string;
  val: string;
}

export const IOS_TIMEZONE_PRESETS: readonly IosTimezonePreset[] = [
  { labelZh: "美西 · 洛杉矶", labelEn: "US West · Los Angeles", shortZh: "美西", shortEn: "US West", offset: "UTC-8", val: "America/Los_Angeles" },
  { labelZh: "美东 · 纽约", labelEn: "US East · New York", shortZh: "美东", shortEn: "US East", offset: "UTC-5", val: "America/New_York" },
  { labelZh: "英国 · 伦敦", labelEn: "UK · London", shortZh: "伦敦", shortEn: "London", offset: "UTC+0", val: "Europe/London" },
  { labelZh: "德国 · 法兰克福", labelEn: "Germany · Frankfurt", shortZh: "法兰克福", shortEn: "Frankfurt", offset: "UTC+1", val: "Europe/Berlin" },
  { labelZh: "新加坡", labelEn: "Singapore", shortZh: "新加坡", shortEn: "Singapore", offset: "UTC+8", val: "Asia/Singapore" },
  { labelZh: "中国 · 香港", labelEn: "Hong Kong", shortZh: "香港", shortEn: "Hong Kong", offset: "UTC+8", val: "Asia/Hong_Kong" },
  { labelZh: "中国 · 上海", labelEn: "China · Shanghai", shortZh: "上海", shortEn: "Shanghai", offset: "UTC+8", val: "Asia/Shanghai" },
  { labelZh: "中国 · 台北", labelEn: "Taipei", shortZh: "台北", shortEn: "Taipei", offset: "UTC+8", val: "Asia/Taipei" },
  { labelZh: "日本 · 东京", labelEn: "Japan · Tokyo", shortZh: "东京", shortEn: "Tokyo", offset: "UTC+9", val: "Asia/Tokyo" },
  { labelZh: "韩国 · 首尔", labelEn: "Korea · Seoul", shortZh: "首尔", shortEn: "Seoul", offset: "UTC+9", val: "Asia/Seoul" },
  { labelZh: "澳大利亚 · 悉尼", labelEn: "Australia · Sydney", shortZh: "悉尼", shortEn: "Sydney", offset: "UTC+10", val: "Australia/Sydney" },
  { labelZh: "协调世界时", labelEn: "UTC", shortZh: "UTC", shortEn: "UTC", offset: "UTC+0", val: "UTC" },
];

export function inferIosNodeRegion(nodeName: string, english = false): string {
  const s = (nodeName || "").toLowerCase();
  if (/美国|美西|美东|洛杉矶|纽约|硅谷|圣何塞|西雅图|us|usa|america|lax|sjc|nyc|sea/.test(s)) {
    return english ? "United States" : "美国";
  }
  if (/日本|东京|大阪|jp|japan|tokyo|tyo|osa/.test(s)) return english ? "Japan" : "日本";
  if (/新加坡|狮城|sg|singapore|sin/.test(s)) return english ? "Singapore" : "新加坡";
  if (/香港|hk|hong\s*kong|hkg/.test(s)) return english ? "Hong Kong" : "香港";
  if (/台湾|台北|tw|taiwan|tpe/.test(s)) return english ? "Taiwan" : "台湾";
  if (/韩国|首尔|kr|korea|seoul|icn/.test(s)) return english ? "Korea" : "韩国";
  if (/英国|伦敦|uk|gb|london|lon/.test(s)) return english ? "United Kingdom" : "英国";
  if (/德国|法兰克福|欧洲|de|germany|frankfurt|fra|eu/.test(s)) return english ? "Europe" : "欧洲";
  if (/澳洲|澳大利亚|悉尼|au|australia|sydney|syd/.test(s)) return english ? "Australia" : "澳洲";
  return english ? "Other Regions" : "其他地区";
}

export function inferIosNodeTimezone(nodeName: string): string | null {
  const s = (nodeName || "").toLowerCase();
  if (/美东|纽约|华盛顿|nyc|new\s*york|iad|ewr/.test(s)) return "America/New_York";
  if (/美国|美西|洛杉矶|硅谷|圣何塞|西雅图|us|usa|lax|sjc|sea/.test(s)) return "America/Los_Angeles";
  if (/日本|东京|大阪|jp|tokyo|tyo|osa/.test(s)) return "Asia/Tokyo";
  if (/新加坡|狮城|sg|singapore|sin/.test(s)) return "Asia/Singapore";
  if (/香港|hk|hong\s*kong|hkg/.test(s)) return "Asia/Hong_Kong";
  if (/台湾|台北|tw|taiwan|tpe/.test(s)) return "Asia/Taipei";
  if (/韩国|首尔|kr|seoul|icn/.test(s)) return "Asia/Seoul";
  if (/英国|伦敦|uk|gb|london|lon/.test(s)) return "Europe/London";
  if (/德国|法兰克福|de|frankfurt|fra/.test(s)) return "Europe/Berlin";
  if (/澳洲|悉尼|au|sydney|syd/.test(s)) return "Australia/Sydney";
  return null;
}

export function iosFontScaleFromZoom(zoomPercent: number): number {
  const clamped = Math.max(80, Math.min(150, Number.isFinite(zoomPercent) ? zoomPercent : 100));
  return Number((clamped / 100).toFixed(3));
}

export function applyIosFontScale(zoomPercent: number, isIos: boolean): void {
  const html = document.documentElement;
  if (!isIos) {
    html.style.removeProperty("--ios-font-scale");
    return;
  }
  // Use CSS custom property instead of document zoom so safe-area insets and
  // NativeManagerTabBar frame measurements stay 1:1 in CSS pixels.
  html.style.setProperty("--ios-font-scale", String(iosFontScaleFromZoom(zoomPercent)));
}

export function isIosReduceMotion(): boolean {
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return true;
  }
  return document.documentElement.dataset.reduceMotion === "true";
}

export const IOS_ICONS = {
  filter: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="7" y1="12" x2="17" y2="12"/><line x1="10" y1="18" x2="14" y2="18"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  back: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
  chevron: `<svg class="ios-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="16.65" y1="16.65" x2="21" y2="21"/></svg>`,
  warn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  sliders: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>`,
  palette: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`,
  bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
  bolt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  cloud: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>`,
  cloudDrive: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
  server: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>`,
  wifi: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>`,
  fileLock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><rect x="9" y="13" width="6" height="5" rx="1"/><path d="M10.5 13v-1a1.5 1.5 0 0 1 3 0v1"/></svg>`,
  pulse: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
  info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
  gauge: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>`,
  note: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`,
  sparkles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"/></svg>`,
  users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  userPlus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>`,
  megaphone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>`,
  folder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  brain: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z"/></svg>`,
  gift: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  github: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"/></svg>`,
  globePlus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M12 3a13 13 0 0 1 3 9 13 13 0 0 1-3 9 13 13 0 0 1-3-9 13 13 0 0 1 3-9z"/></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  photo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-4.8-4.8a1.5 1.5 0 0 0-2.1 0L6 19.2"/></svg>`,
  grip6: `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="3.5" r="1.25"/><circle cx="10.5" cy="3.5" r="1.25"/><circle cx="5.5" cy="8" r="1.25"/><circle cx="10.5" cy="8" r="1.25"/><circle cx="5.5" cy="12.5" r="1.25"/><circle cx="10.5" cy="12.5" r="1.25"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  ellipsis: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>`,
  send: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="6 11 12 5 18 11"/></svg>`,
  chevronDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`,
  tabMessage: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
  tabContacts: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.8 18.2a6.5 6.5 0 0 1 10.4 0"/></svg>`,
  settingsGear: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c0 .66.39 1.26 1 1.51h.09a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
  refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
} as const;

// ----- Orca-Style Customizable Bottom Tabs & More Sheet State -----

export type IosRootTabId =
  | "messages"
  | "contacts"
  | "me"
  | "notes"
  | "prompt-templates"
  | "account-groups"
  | "proxy-pool";

export interface IosTabPageMeta {
  id: IosRootTabId;
  labelZh: string;
  labelEn: string;
  shortZh: string;
  shortEn: string;
  icon: string;
  symbol: string;
  locked?: boolean;
}

export const IOS_ALL_TAB_PAGES: readonly IosTabPageMeta[] = [
  { id: "messages", labelZh: "消息", labelEn: "Messages", shortZh: "消息", shortEn: "Messages", icon: IOS_ICONS.tabMessage, symbol: "message", locked: true },
  { id: "contacts", labelZh: "联系人", labelEn: "Contacts", shortZh: "联系人", shortEn: "Contacts", icon: IOS_ICONS.tabContacts, symbol: "person.crop.circle" },
  { id: "me", labelZh: "设置", labelEn: "Settings", shortZh: "设置", shortEn: "Settings", icon: IOS_ICONS.settingsGear, symbol: "gearshape" },
  { id: "notes", labelZh: "全局笔记本", labelEn: "Notes", shortZh: "笔记", shortEn: "Notes", icon: IOS_ICONS.note, symbol: "doc.text" },
  { id: "prompt-templates", labelZh: "Prompt 模板", labelEn: "Prompt Templates", shortZh: "模板", shortEn: "Templates", icon: IOS_ICONS.sparkles, symbol: "sparkles" },
  { id: "account-groups", labelZh: "账号分组管理", labelEn: "Account Groups", shortZh: "分组", shortEn: "Groups", icon: IOS_ICONS.folder, symbol: "folder" },
  { id: "proxy-pool", labelZh: "代理池", labelEn: "Proxy Pool", shortZh: "代理池", shortEn: "Proxies", icon: IOS_ICONS.globe, symbol: "globe" },
];

export const IOS_DEFAULT_PRIMARY_TABS: readonly IosRootTabId[] = ["messages", "contacts", "me"];
export const IOS_DEFAULT_OVERFLOW_TABS: readonly IosRootTabId[] = [
  "notes",
  "prompt-templates",
  "account-groups",
  "proxy-pool",
];

const IOS_PRIMARY_TABS_KEY = "maam.ios.tabBarPrimary.v1";
const IOS_OVERFLOW_TABS_KEY = "maam.ios.moreOverflowOrder.v1";
const IOS_PERSONALIZED_PROFILE_KEY = "maam.ios.personalizedContactProfile.v1";
const IOS_QUOTA_DISPLAY_MODE_KEY = "maam.ios.quotaDisplayMode.v1";
const IOS_HIDDEN_PROVIDERS_KEY = "maam.ios.hiddenProviders.v1";

export function getIosTabMeta(id: string): IosTabPageMeta {
  return IOS_ALL_TAB_PAGES.find((t) => t.id === id) ?? IOS_ALL_TAB_PAGES[0];
}

export function availableIosTabIds(supportsProxy: boolean): IosRootTabId[] {
  return IOS_ALL_TAB_PAGES
    .map((t) => t.id)
    .filter((id) => supportsProxy || id !== "proxy-pool");
}

export function loadIosTabLayout(supportsProxy: boolean): {
  primary: IosRootTabId[];
  overflow: IosRootTabId[];
} {
  const allowed = new Set<IosRootTabId>(availableIosTabIds(supportsProxy));
  let primary: IosRootTabId[] = [...IOS_DEFAULT_PRIMARY_TABS];
  let savedOverflow: IosRootTabId[] = [];
  try {
    const rawPrimary = localStorage.getItem(IOS_PRIMARY_TABS_KEY);
    if (rawPrimary) {
      const parsed = JSON.parse(rawPrimary);
      if (Array.isArray(parsed)) {
        const clean = parsed.filter(
          (x): x is IosRootTabId => typeof x === "string" && allowed.has(x as IosRootTabId)
        );
        const deduped: IosRootTabId[] = ["messages"];
        for (const id of clean) {
          if (id !== "messages" && !deduped.includes(id)) deduped.push(id);
          if (deduped.length >= 4) break;
        }
        if (deduped.length >= 2) primary = deduped;
      }
    }
    const rawOverflow = localStorage.getItem(IOS_OVERFLOW_TABS_KEY);
    if (rawOverflow) {
      const parsed = JSON.parse(rawOverflow);
      if (Array.isArray(parsed)) {
        savedOverflow = parsed.filter(
          (x): x is IosRootTabId => typeof x === "string" && allowed.has(x as IosRootTabId)
        );
      }
    }
  } catch {
    // fallback to defaults
  }
  const overflow: IosRootTabId[] = [];
  for (const id of savedOverflow) {
    if (!primary.includes(id) && !overflow.includes(id) && allowed.has(id)) {
      overflow.push(id);
    }
  }
  for (const id of IOS_DEFAULT_OVERFLOW_TABS) {
    if (allowed.has(id) && !primary.includes(id) && !overflow.includes(id)) {
      overflow.push(id);
    }
  }
  for (const id of allowed) {
    if (!primary.includes(id) && !overflow.includes(id)) {
      overflow.push(id);
    }
  }
  return { primary, overflow };
}

export function saveIosTabLayout(primary: IosRootTabId[], overflow: IosRootTabId[]): void {
  try {
    localStorage.setItem(IOS_PRIMARY_TABS_KEY, JSON.stringify(primary));
    localStorage.setItem(IOS_OVERFLOW_TABS_KEY, JSON.stringify(overflow));
  } catch {
    // ignore storage quota errors
  }
}

export function isIosTabLayoutDefault(
  primary: readonly IosRootTabId[],
  overflow: readonly IosRootTabId[],
  supportsProxy: boolean
): boolean {
  const defaultOverflow = IOS_DEFAULT_OVERFLOW_TABS.filter(
    (id) => supportsProxy || id !== "proxy-pool"
  );
  return (
    primary.join(",") === IOS_DEFAULT_PRIMARY_TABS.join(",") &&
    overflow.join(",") === defaultOverflow.join(",")
  );
}

export function applyIosMoreDragDrop(opts: {
  primary: readonly IosRootTabId[];
  overflow: readonly IosRootTabId[];
  dragId: IosRootTabId;
  targetZone: "primary" | "overflow";
  targetIndex: number;
}): { primary: IosRootTabId[]; overflow: IosRootTabId[]; changed: boolean } {
  const { dragId, targetZone, targetIndex } = opts;
  if (!dragId || dragId === "messages") {
    return { primary: [...opts.primary], overflow: [...opts.overflow], changed: false };
  }
  let primary = [...opts.primary];
  let overflow = [...opts.overflow];
  const fromPrimary = primary.includes(dragId);

  if (fromPrimary) {
    primary = primary.filter((x) => x !== dragId);
  } else {
    overflow = overflow.filter((x) => x !== dragId);
  }

  if (targetZone === "primary") {
    const clampedIdx = Math.max(1, Math.min(targetIndex, primary.length));
    primary.splice(clampedIdx, 0, dragId);
    if (primary.length > 4) {
      const bumped = primary.pop();
      if (bumped && bumped !== "messages") overflow.unshift(bumped);
    }
  } else {
    // Keep at least 2 items in primary (messages + 1 tab)
    if (fromPrimary && primary.length < 2) {
      return { primary: [...opts.primary], overflow: [...opts.overflow], changed: false };
    }
    const clampedIdx = Math.max(0, Math.min(targetIndex, overflow.length));
    overflow.splice(clampedIdx, 0, dragId);
  }

  const changed =
    primary.join(",") !== opts.primary.join(",") || overflow.join(",") !== opts.overflow.join(",");
  if (changed) saveIosTabLayout(primary, overflow);
  return { primary, overflow, changed };
}

export function loadIosPersonalizedProfile(): boolean {
  try {
    return localStorage.getItem(IOS_PERSONALIZED_PROFILE_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveIosPersonalizedProfile(enabled: boolean): void {
  try {
    localStorage.setItem(IOS_PERSONALIZED_PROFILE_KEY, enabled ? "1" : "0");
  } catch {
    // ignore storage errors
  }
}

export type IosQuotaDisplayMode = "used" | "remaining";

export function loadIosQuotaDisplayMode(): IosQuotaDisplayMode {
  try {
    return localStorage.getItem(IOS_QUOTA_DISPLAY_MODE_KEY) === "used" ? "used" : "remaining";
  } catch {
    return "remaining";
  }
}

export function saveIosQuotaDisplayMode(mode: IosQuotaDisplayMode): void {
  try {
    localStorage.setItem(IOS_QUOTA_DISPLAY_MODE_KEY, mode);
  } catch {
    // ignore storage errors
  }
}

export function loadIosHiddenProviders(): string[] | null {
  try {
    const raw = localStorage.getItem(IOS_HIDDEN_PROVIDERS_KEY);
    if (raw === null) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed.filter((x): x is string => typeof x === "string" && x.trim().length > 0);
  } catch {
    return null;
  }
}

export function saveIosHiddenProviders(ids: readonly string[]): void {
  try {
    localStorage.setItem(IOS_HIDDEN_PROVIDERS_KEY, JSON.stringify(Array.from(new Set(ids))));
  } catch {
    // ignore storage errors
  }
}

let activePlatformDragCleanup: (() => void) | null = null;

interface SmoothTwoGroupDragOpts {
  zoneA: HTMLElement;
  zoneB: HTMLElement;
  scrollEl: HTMLElement | null;
  rowSelector: string;
  handleSelector: string;
  getRowId: (row: HTMLElement) => string | undefined;
  canDragRow?: (row: HTMLElement) => boolean;
  minZoneACount?: number;
  minZoneAPredicate?: (row: HTMLElement) => boolean;
  maxZoneACount?: number;
  lockedZoneATopCount?: number;
  onLiveReorder?: (zoneAIds: string[], zoneBIds: string[]) => void;
  onCommit: (zoneAIds: string[], zoneBIds: string[]) => void;
}

const IOS_DRAG_SPRING_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

function dragRubberband(delta: number, maxRange = 20, factor = 0.32): number {
  return (delta * maxRange * factor) / (maxRange + factor * Math.abs(delta));
}

function attachIosSmoothTwoGroupDrag(opts: SmoothTwoGroupDragOpts): () => void {
  const {
    zoneA,
    zoneB,
    scrollEl,
    rowSelector,
    handleSelector,
    getRowId,
    canDragRow = () => true,
    minZoneACount = 1,
    minZoneAPredicate = () => true,
    maxZoneACount = Number.POSITIVE_INFINITY,
    lockedZoneATopCount = 0,
    onLiveReorder,
    onCommit,
  } = opts;

  const targetHeights = new WeakMap<HTMLElement, number>();
  const listeners: Array<() => void> = [];
  let activeSessionCleanup: (() => void) | null = null;

  const isReducedMotion = () =>
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const getRows = (zone: HTMLElement): HTMLElement[] =>
    Array.from(zone.querySelectorAll<HTMLElement>(`:scope > ${rowSelector}`));

  const getIds = (zone: HTMLElement): string[] =>
    getRows(zone)
      .map((r) => getRowId(r))
      .filter((id): id is string => Boolean(id));

  const cancelRunningAnims = (el: HTMLElement) => {
    if (typeof el.getAnimations !== "function") return;
    for (const anim of el.getAnimations()) {
      if (anim.id === "ios-drag-flip" || anim.id === "ios-drag-height") {
        anim.cancel();
      }
    }
  };

  const updateEmptyHints = () => {
    for (const zone of [zoneA, zoneB]) {
      const hint = zone.querySelector<HTMLElement>(":scope > .ios-drag-empty-hint");
      if (hint) {
        hint.classList.toggle("is-hidden", getRows(zone).length > 0);
      }
    }
  };

  const flipAcrossZones = (placeholderEl: HTMLElement, mutateDom: () => void) => {
    const dur = isReducedMotion() ? 0 : 275;
    const allRows = [...getRows(zoneA), ...getRows(zoneB)];
    const prevRowRects = new Map<HTMLElement, DOMRect>();
    for (const r of allRows) {
      prevRowRects.set(r, r.getBoundingClientRect());
    }
    const prevRectA = zoneA.getBoundingClientRect();
    const prevRectB = zoneB.getBoundingClientRect();

    // Cancel running animations only AFTER reading live presentation coordinates
    cancelRunningAnims(zoneA);
    cancelRunningAnims(zoneB);
    for (const r of allRows) cancelRunningAnims(r);

    mutateDom();
    updateEmptyHints();

    const nextRectA = zoneA.getBoundingClientRect();
    const nextRectB = zoneB.getBoundingClientRect();
    targetHeights.set(zoneA, nextRectA.height);
    targetHeights.set(zoneB, nextRectB.height);

    if (dur <= 0) return;

    if (Math.abs(prevRectA.height - nextRectA.height) > 0.5 && typeof zoneA.animate === "function") {
      const animA = zoneA.animate(
        [{ height: `${prevRectA.height}px` }, { height: `${nextRectA.height}px` }],
        { duration: dur, easing: IOS_DRAG_SPRING_EASE }
      );
      animA.id = "ios-drag-height";
    }
    if (Math.abs(prevRectB.height - nextRectB.height) > 0.5 && typeof zoneB.animate === "function") {
      const animB = zoneB.animate(
        [{ height: `${prevRectB.height}px` }, { height: `${nextRectB.height}px` }],
        { duration: dur, easing: IOS_DRAG_SPRING_EASE }
      );
      animB.id = "ios-drag-height";
    }

    const updatedRows = [...getRows(zoneA), ...getRows(zoneB)];
    for (const r of updatedRows) {
      if (r === placeholderEl) continue;
      const prev = prevRowRects.get(r);
      if (!prev) continue;
      const next = r.getBoundingClientRect();
      const newZone = r.parentElement === zoneA ? zoneA : zoneB;
      const prevZoneTopAtT0 = newZone === zoneA ? prevRectA.top : prevRectB.top;
      const nextZoneTop = newZone === zoneA ? nextRectA.top : nextRectB.top;
      const dy = prev.top - (prevZoneTopAtT0 + (next.top - nextZoneTop));
      if (Math.abs(dy) > 0.5 && typeof r.animate === "function") {
        const anim = r.animate(
          [
            { transform: `translate3d(0, ${dy}px, 0)` },
            { transform: "translate3d(0, 0, 0)" },
          ],
          { duration: dur, easing: IOS_DRAG_SPRING_EASE }
        );
        anim.id = "ios-drag-flip";
      }
    }
  };

  const handles = [
    ...Array.from(zoneA.querySelectorAll<HTMLElement>(handleSelector)),
    ...Array.from(zoneB.querySelectorAll<HTMLElement>(handleSelector)),
  ];

  handles.forEach((handle) => {
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const rowEl = handle.closest<HTMLElement>(rowSelector);
      if (!rowEl || !canDragRow(rowEl)) return;
      const dragId = getRowId(rowEl);
      if (!dragId) return;

      // Interrupt any in-flight settle cleanly before starting a new drag
      activeSessionCleanup?.();
      activeSessionCleanup = null;

      e.preventDefault();
      e.stopPropagation();
      const pointerId = e.pointerId;
      try {
        handle.setPointerCapture(pointerId);
      } catch {}

      const startRect = rowEl.getBoundingClientRect();
      const startPointerX = e.clientX;
      const startPointerY = e.clientY;
      const grabOffsetY = startPointerY - startRect.top;
      const initialIdsKey = `${getIds(zoneA).join(",")}|${getIds(zoneB).join(",")}`;

      // Create lifted floating clone following the finger
      const floating = rowEl.cloneNode(true) as HTMLElement;
      floating.classList.remove("is-placeholder");
      floating.classList.add("ios-drag-floating");
      floating.style.width = `${startRect.width}px`;
      floating.style.height = `${startRect.height}px`;
      floating.style.left = `${startRect.left}px`;
      floating.style.top = `${startRect.top}px`;
      floating.style.transform = "translate3d(0px, 0px, 0)";
      document.body.appendChild(floating);

      // Turn original row into a clean empty pocket (no duplicate ghost, no blue box)
      rowEl.classList.add("is-placeholder");
      zoneA.classList.add("is-drag-active");
      zoneB.classList.add("is-drag-active");

      const liftRaf = requestAnimationFrame(() => {
        floating.classList.add("is-lifted");
      });

      let curTranslateX = 0;
      let curTranslateY = 0;
      let lastClientY = startPointerY;
      let rafAutoScroll = 0;
      let settleTimer: number | null = null;
      let finished = false;
      let lastTargetKey = `${rowEl.parentElement === zoneA ? "A" : "B"}:${getRows(
        rowEl.parentElement === zoneA ? zoneA : zoneB
      ).indexOf(rowEl)}`;

      const positionFloating = (clientX: number, clientY: number) => {
        curTranslateX = dragRubberband(clientX - startPointerX, 20, 0.32);
        curTranslateY = clientY - grabOffsetY - startRect.top;
        floating.style.transform = `translate3d(${curTranslateX}px, ${curTranslateY}px, 0)`;
      };

      const evaluateDropPosition = (clientY: number) => {
        const dragCenterY = clientY - grabOffsetY + startRect.height / 2;
        const rectA = zoneA.getBoundingClientRect();
        const rectB = zoneB.getBoundingClientRect();
        const midBoundary = (rectA.bottom + rectB.top) / 2;

        let targetZone: HTMLElement = dragCenterY <= midBoundary ? zoneA : zoneB;

        if (targetZone === zoneB && rowEl.parentElement === zoneA) {
          const remainingValidInA = getRows(zoneA).filter(
            (r) => r !== rowEl && minZoneAPredicate(r)
          );
          if (minZoneAPredicate(rowEl) && remainingValidInA.length < minZoneACount) {
            targetZone = zoneA;
          }
        }

        const containerRect = targetZone.getBoundingClientRect();
        const otherRows = getRows(targetZone).filter((r) => r !== rowEl);
        let insertIdx = otherRows.length;
        let accY = containerRect.top;
        for (let i = 0; i < otherRows.length; i++) {
          const rH = otherRows[i].offsetHeight || startRect.height;
          if (dragCenterY < accY + rH / 2) {
            insertIdx = i;
            break;
          }
          accY += rH;
        }
        if (targetZone === zoneA && insertIdx < lockedZoneATopCount) {
          insertIdx = lockedZoneATopCount;
        }

        const targetKey = `${targetZone === zoneA ? "A" : "B"}:${insertIdx}`;
        if (targetKey === lastTargetKey) return;
        lastTargetKey = targetKey;

        flipAcrossZones(rowEl, () => {
          const siblings = getRows(targetZone).filter((r) => r !== rowEl);
          const beforeNode = siblings[insertIdx] ?? null;
          if (beforeNode) {
            targetZone.insertBefore(rowEl, beforeNode);
          } else {
            const hint = targetZone.querySelector<HTMLElement>(":scope > .ios-drag-empty-hint");
            if (hint) targetZone.insertBefore(rowEl, hint);
            else targetZone.appendChild(rowEl);
          }

          const aRowsNow = getRows(zoneA);
          if (aRowsNow.length > maxZoneACount) {
            const bumped = aRowsNow.filter((r) => r !== rowEl).pop();
            if (bumped) {
              const firstInB =
                getRows(zoneB)[0] ??
                zoneB.querySelector<HTMLElement>(":scope > .ios-drag-empty-hint");
              if (firstInB) zoneB.insertBefore(bumped, firstInB);
              else zoneB.appendChild(bumped);
            }
          }
        });

        onLiveReorder?.(getIds(zoneA), getIds(zoneB));
      };

      const autoScrollLoop = () => {
        if (finished) return;
        if (scrollEl) {
          const sr = scrollEl.getBoundingClientRect();
          const edge = 56;
          let delta = 0;
          if (lastClientY < sr.top + edge) {
            delta = -Math.ceil(((sr.top + edge - lastClientY) / edge) * 9);
          } else if (lastClientY > sr.bottom - edge) {
            delta = Math.ceil(((lastClientY - (sr.bottom - edge)) / edge) * 9);
          }
          if (delta !== 0) {
            const prevTop = scrollEl.scrollTop;
            scrollEl.scrollTop += delta;
            if (scrollEl.scrollTop !== prevTop) {
              evaluateDropPosition(lastClientY);
            }
          }
        }
        rafAutoScroll = requestAnimationFrame(autoScrollLoop);
      };
      rafAutoScroll = requestAnimationFrame(autoScrollLoop);

      const onMove = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId || finished) return;
        ev.preventDefault();
        lastClientY = ev.clientY;
        positionFloating(ev.clientX, ev.clientY);
        evaluateDropPosition(ev.clientY);
      };

      const teardownVisuals = (shouldCommit: boolean) => {
        if (settleTimer !== null) {
          window.clearTimeout(settleTimer);
          settleTimer = null;
        }
        cancelAnimationFrame(liftRaf);
        cancelAnimationFrame(rafAutoScroll);
        floating.remove();
        rowEl.classList.remove("is-placeholder");
        zoneA.classList.remove("is-drag-active");
        zoneB.classList.remove("is-drag-active");
        if (shouldCommit) {
          const nextA = getIds(zoneA);
          const nextB = getIds(zoneB);
          const nextIdsKey = `${nextA.join(",")}|${nextB.join(",")}`;
          if (nextIdsKey !== initialIdsKey) {
            onCommit(nextA, nextB);
          }
        }
      };

      const finish = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId || finished) return;
        finished = true;
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", finish);
        window.removeEventListener("pointercancel", finish);
        cancelAnimationFrame(liftRaf);
        cancelAnimationFrame(rafAutoScroll);
        try {
          if (handle.hasPointerCapture(pointerId)) handle.releasePointerCapture(pointerId);
        } catch {}

        const cancelled = ev.type === "pointercancel";
        if (cancelled || isReducedMotion()) {
          activeSessionCleanup = null;
          teardownVisuals(!cancelled);
          return;
        }

        // Compute exact final slot without snapping any running container height animation
        const curHeightA = zoneA.getBoundingClientRect().height;
        const targetHeightA = targetHeights.get(zoneA);
        const remainingDeltaA =
          typeof targetHeightA === "number" ? targetHeightA - curHeightA : 0;
        const liveEndRect = rowEl.getBoundingClientRect();
        const finalTop =
          rowEl.parentElement === zoneB ? liveEndRect.top + remainingDeltaA : liveEndRect.top;
        const finalDx = liveEndRect.left - startRect.left;
        const finalDy = finalTop - startRect.top;

        const parentZone = rowEl.parentElement === zoneA ? zoneA : zoneB;
        const finalSiblings = getRows(parentZone);
        const finalIdx = finalSiblings.indexOf(rowEl);
        const isFirst = finalIdx === 0;
        const isLast = finalIdx === finalSiblings.length - 1;
        const targetRadius = `${isFirst ? 16 : 0}px ${isFirst ? 16 : 0}px ${isLast ? 16 : 0}px ${
          isLast ? 16 : 0
        }px`;

        let settled = false;
        const finalizeSettle = (commit: boolean) => {
          if (settled) return;
          settled = true;
          activeSessionCleanup = null;
          teardownVisuals(commit);
        };

        activeSessionCleanup = () => finalizeSettle(true);
        settleTimer = window.setTimeout(() => finalizeSettle(true), 290);

        floating.classList.remove("is-lifted");
        floating.classList.add("is-settling");
        floating.style.borderRadius = targetRadius;
        floating.getBoundingClientRect();
        floating.style.transform = `translate3d(${finalDx}px, ${finalDy}px, 0)`;
        floating.addEventListener("transitionend", (te) => {
          if (te.propertyName === "transform" || te.propertyName === "scale") {
            finalizeSettle(true);
          }
        });
      };

      activeSessionCleanup = () => {
        finished = true;
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", finish);
        window.removeEventListener("pointercancel", finish);
        try {
          if (handle.hasPointerCapture(pointerId)) handle.releasePointerCapture(pointerId);
        } catch {}
        teardownVisuals(false);
      };

      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", finish);
      window.addEventListener("pointercancel", finish);
    };

    handle.addEventListener("pointerdown", onPointerDown);
    listeners.push(() => handle.removeEventListener("pointerdown", onPointerDown));
  });

  return () => {
    activeSessionCleanup?.();
    activeSessionCleanup = null;
    listeners.forEach((fn) => fn());
  };
}

export function attachIosPlatformDragReorder(opts: {
  visibleBox: HTMLElement | null;
  hiddenBox: HTMLElement | null;
  onLiveReorder?: (visibleIds: string[], hiddenIds: string[]) => void;
  onCommit: (visibleIds: string[], hiddenIds: string[]) => void;
}): void {
  activePlatformDragCleanup?.();
  activePlatformDragCleanup = null;
  const { visibleBox, hiddenBox, onLiveReorder, onCommit } = opts;
  if (!visibleBox || !hiddenBox) return;

  activePlatformDragCleanup = attachIosSmoothTwoGroupDrag({
    zoneA: visibleBox,
    zoneB: hiddenBox,
    scrollEl: visibleBox.closest<HTMLElement>(".ios-scroll"),
    rowSelector: ".ios-plat-drag-row",
    handleSelector: ".ios-plat-drag-handle[data-ios-plat-drag-id]",
    getRowId: (r) => r.dataset.platId,
    minZoneACount: 1,
    minZoneAPredicate: (r) => !r.classList.contains("is-unsupported"),
    onLiveReorder,
    onCommit,
  });
}

export function autoResizeChatInput(el: HTMLTextAreaElement | null): void {
  if (!el) return;
  el.style.height = "auto";
  const next = Math.min(136, Math.max(38, el.scrollHeight));
  el.style.height = `${next}px`;
  el.style.overflowY = el.scrollHeight > 136 ? "auto" : "hidden";
}

export function formatSafeInlineMarkdown(str: string): string {
  const esc = str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
  return esc
    .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`\n]+)`/g, '<code class="chat-inline-code">$1</code>');
}

export interface IosNavbarOptions {
  title: string;
  backLabel?: string;
  backId?: string;
  backAttr?: string;
  rightHtml?: string;
  leftHtml?: string;
  inlineFixed?: boolean;
  disabled?: boolean;
}

export function renderIosNavbar(opts: IosNavbarOptions): string {
  const esc = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const left =
    opts.leftHtml !== undefined
      ? opts.leftHtml
      : opts.backLabel
        ? `<button ${opts.backId ? `id="${esc(opts.backId)}"` : ""} ${opts.backAttr ?? ""} class="ios-nav-btn" type="button" ${opts.disabled ? "disabled" : ""}>${IOS_ICONS.back}<span>${esc(opts.backLabel)}</span></button>`
        : "";
  return `
    <div class="ios-navbar ${opts.inlineFixed ? "inline-fixed" : ""}" data-ios-scroll-nav>
      <div class="ios-navbar-left">${left}</div>
      <div class="ios-navbar-title">${esc(opts.title)}</div>
      <div class="ios-navbar-right">${opts.rightHtml ?? ""}</div>
    </div>
  `;
}

// ----- Physics & Interactive Gesture Controllers (ported from Gemini final) -----

function projectMomentum(velocityPxPerSec: number, decelerationRate = 0.991): number {
  return (velocityPxPerSec / 1000) * decelerationRate / (1 - decelerationRate);
}

function rubberBand(offset: number, dim: number, coeff = 0.55): number {
  const abs = Math.abs(offset);
  const clamped = (abs * coeff * dim) / (dim + coeff * abs);
  return offset < 0 ? -clamped : clamped;
}

class VelocityTracker {
  private samples: Array<{ x: number; y: number; t: number }> = [];
  reset(): void {
    this.samples.length = 0;
  }
  add(x: number, y: number): void {
    const t = performance.now();
    this.samples.push({ x, y, t });
    const cutoff = t - 95;
    while (this.samples.length > 2 && this.samples[0].t < cutoff) {
      this.samples.shift();
    }
  }
  getVelocity(): { vx: number; vy: number } {
    if (this.samples.length < 2) return { vx: 0, vy: 0 };
    const first = this.samples[0];
    const last = this.samples[this.samples.length - 1];
    const dt = (last.t - first.t) / 1000;
    if (dt < 0.004) return { vx: 0, vy: 0 };
    return {
      vx: (last.x - first.x) / dt,
      vy: (last.y - first.y) / dt,
    };
  }
}

interface SpringHandle {
  cancel: () => { value: number; velocity: number };
}

function animateSpring(opts: {
  from: number;
  to: number;
  velocity?: number;
  dampingRatio?: number;
  response?: number;
  onUpdate: (value: number, velocity: number) => void;
  onComplete?: () => void;
}): SpringHandle {
  const {
    from,
    to,
    velocity = 0,
    dampingRatio = 1.0,
    response = 0.3,
    onUpdate,
    onComplete,
  } = opts;
  if (isIosReduceMotion()) {
    onUpdate(to, 0);
    onComplete?.();
    return { cancel: () => ({ value: to, velocity: 0 }) };
  }
  const omega = (2 * Math.PI) / Math.max(0.08, response);
  const k = omega * omega;
  const c = 2 * dampingRatio * omega;
  let x = from;
  let v = velocity;
  let lastT = performance.now();
  let rafId = 0;
  let stopped = false;
  const step = (now: number) => {
    if (stopped) return;
    const dt = Math.min(0.032, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;
    const subSteps = 2;
    const h = dt / subSteps;
    for (let i = 0; i < subSteps; i++) {
      const acc = -k * (x - to) - c * v;
      v += acc * h;
      x += v * h;
    }
    onUpdate(x, v);
    if (Math.abs(x - to) < 0.35 && Math.abs(v) < 6) {
      stopped = true;
      onUpdate(to, 0);
      onComplete?.();
      return;
    }
    rafId = requestAnimationFrame(step);
  };
  rafId = requestAnimationFrame(step);
  return {
    cancel: () => {
      stopped = true;
      cancelAnimationFrame(rafId);
      return { value: x, velocity: v };
    },
  };
}

let activeEdgeSwipeCleanup: (() => void) | null = null;
let activeSheetDragCleanup: (() => void) | null = null;
let activeMoreDragCleanup: (() => void) | null = null;

export function detachIosGestures(): void {
  activeEdgeSwipeCleanup?.();
  activeEdgeSwipeCleanup = null;
  activeSheetDragCleanup?.();
  activeSheetDragCleanup = null;
  activeMoreDragCleanup?.();
  activeMoreDragCleanup = null;
  activePlatformDragCleanup?.();
  activePlatformDragCleanup = null;
}

export function attachIosEdgeSwipeBack(opts: {
  pageEl: HTMLElement | null;
  backdropEl?: HTMLElement | null;
  underPageEl?: HTMLElement | null;
  canSwipe?: () => boolean;
  onBeforePop?: () => boolean;
  onCommitPop: () => void;
}): void {
  activeEdgeSwipeCleanup?.();
  activeEdgeSwipeCleanup = null;
  const {
    pageEl,
    backdropEl,
    underPageEl,
    canSwipe = () => true,
    onBeforePop = () => true,
    onCommitPop,
  } = opts;
  if (!pageEl) return;

  const tracker = new VelocityTracker();
  let pointerId: number | null = null;
  let startX = 0;
  let startY = 0;
  let baseOffset = 0;
  let currentX = 0;
  let active = false;
  let decided = false;
  let activeSpring: SpringHandle | null = null;
  let suppressClickUntil = 0;
  let isReleasingCapture = false;
  let popCommitted = false;
  let windowBound = false;

  const applyProgress = (x: number) => {
    const w = Math.max(1, pageEl.clientWidth || window.innerWidth);
    const clamped = Math.max(0, Math.min(w, x));
    currentX = clamped;
    const p = clamped / w;
    pageEl.style.transform = `translate3d(${clamped.toFixed(1)}px, 0, 0)`;
    pageEl.style.boxShadow =
      p > 0.005 ? `-12px 0 32px rgba(0, 0, 0, ${(0.22 * (1 - p)).toFixed(3)})` : "";
    if (underPageEl) {
      underPageEl.style.transform = `translate3d(${(-28 * (1 - p)).toFixed(1)}%, 0, 0)`;
    }
    if (backdropEl) {
      backdropEl.style.opacity = String(Math.max(0, 0.2 * (1 - p)).toFixed(3));
    }
  };

  const resetStyles = () => {
    currentX = 0;
    baseOffset = 0;
    pageEl.classList.remove("is-swiping");
    if (underPageEl) underPageEl.classList.remove("is-swiping-under");
    pageEl.style.transform = "";
    pageEl.style.boxShadow = "";
    if (underPageEl) underPageEl.style.transform = "";
    if (backdropEl) backdropEl.style.opacity = "";
  };

  const safeReleaseCapture = (pid: number) => {
    try {
      if (pageEl.hasPointerCapture(pid)) {
        isReleasingCapture = true;
        pageEl.releasePointerCapture(pid);
      }
    } catch {
      // ignore if capture already lost
    } finally {
      isReleasingCapture = false;
    }
  };

  const detachWindowListeners = () => {
    if (!windowBound) return;
    windowBound = false;
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", finish);
    window.removeEventListener("pointercancel", finish);
  };

  const attachWindowListeners = () => {
    if (windowBound) return;
    windowBound = true;
    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
  };

  const abortGesture = (animateBack = false) => {
    const pid = pointerId;
    pointerId = null;
    detachWindowListeners();
    if (pid !== null) safeReleaseCapture(pid);
    const wasActive = active;
    active = false;
    decided = false;
    activeSpring?.cancel();
    activeSpring = null;
    if (animateBack && wasActive && currentX > 0.5 && !isIosReduceMotion()) {
      activeSpring = animateSpring({
        from: currentX,
        to: 0,
        velocity: 0,
        dampingRatio: 1.0,
        response: 0.24,
        onUpdate: (v) => applyProgress(v),
        onComplete: () => {
          activeSpring = null;
          resetStyles();
        },
      });
    } else {
      resetStyles();
    }
  };

  const onClickCapture = (e: MouseEvent) => {
    if (performance.now() < suppressClickUntil) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 || !canSwipe() || pointerId !== null || popCommitted) return;
    if ((e.target as HTMLElement | null)?.closest('input, textarea, select, [data-no-edge-swipe]')) return;
    const rect = pageEl.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    // True iOS left-edge interactive pop zone (~36-48px) — never hijacks blank-area taps
    const edgeZone = Math.min(48, Math.max(36, Math.round(rect.width * 0.12)));

    // Clear enter animation fill-mode so inline transform is never locked
    pageEl.classList.remove("entering", "just-opened");
    pageEl.closest(".inline-modal")?.classList.remove("animate-in");

    if (activeSpring) {
      const live = activeSpring.cancel();
      activeSpring = null;
      baseOffset = live.value;
      active = true;
      decided = true;
    } else {
      if (localX > edgeZone) return;
      baseOffset = 0;
      active = false;
      decided = false;
    }
    pointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    tracker.reset();
    tracker.add(e.clientX, e.clientY);
    attachWindowListeners();
  };

  const onPointerMove = (e: PointerEvent) => {
    if (pointerId === null || e.pointerId !== pointerId) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (!decided) {
      if (Math.hypot(dx, dy) < 14) return;
      if (dx >= 14 && dx > Math.abs(dy) * 1.6) {
        decided = true;
        active = true;
        pageEl.classList.add("is-swiping");
        if (underPageEl) underPageEl.classList.add("is-swiping-under");
        try {
          pageEl.setPointerCapture(e.pointerId);
        } catch {}
      } else {
        pointerId = null;
        detachWindowListeners();
        return;
      }
    }
    if (!active) return;
    e.preventDefault();
    tracker.add(e.clientX, e.clientY);
    applyProgress(baseOffset + dx);
  };

  const finish = (e: PointerEvent) => {
    if (pointerId === null || e.pointerId !== pointerId) return;
    const pid = pointerId;
    pointerId = null;
    detachWindowListeners();
    safeReleaseCapture(pid);
    if (!active) {
      decided = false;
      return;
    }
    active = false;
    decided = false;
    suppressClickUntil = performance.now() + 260;
    const w = Math.max(1, pageEl.clientWidth || window.innerWidth);
    const { vx } = tracker.getVelocity();
    const projected = currentX + projectMomentum(vx, 0.991);
    const isCancelEvent = e.type === "pointercancel";
    // Require real travel distance (>= 48px for flick or >= 38% width) and respect reversal velocity sign
    const shouldPop =
      !isCancelEvent &&
      vx >= -120 &&
      ((currentX >= w * 0.38 && projected > w * 0.35) ||
        (currentX >= 48 && vx > 420 && projected > w * 0.48));
    if (shouldPop && !popCommitted && onBeforePop()) {
      popCommitted = true;
      activeSpring = animateSpring({
        from: currentX,
        to: w,
        velocity: vx,
        dampingRatio: 1.0,
        response: 0.28,
        onUpdate: (v) => applyProgress(v),
        onComplete: () => {
          activeSpring = null;
          resetStyles();
          onCommitPop();
        },
      });
    } else {
      activeSpring = animateSpring({
        from: currentX,
        to: 0,
        velocity: vx,
        dampingRatio: 1.0,
        response: 0.28,
        onUpdate: (v) => applyProgress(v),
        onComplete: () => {
          activeSpring = null;
          resetStyles();
        },
      });
    }
  };

  const onLostPointerCapture = (e: PointerEvent) => {
    if (isReleasingCapture) return;
    if (pointerId !== null && e.pointerId === pointerId) {
      abortGesture(true);
    }
  };

  const onSystemInterrupt = () => {
    if (pointerId !== null || active || activeSpring || currentX > 0.5) {
      abortGesture(false);
    }
  };

  const onVisibilityChange = () => {
    if (document.hidden) onSystemInterrupt();
  };

  pageEl.addEventListener("click", onClickCapture, true);
  pageEl.addEventListener("pointerdown", onPointerDown);
  pageEl.addEventListener("lostpointercapture", onLostPointerCapture);
  window.addEventListener("blur", onSystemInterrupt);
  window.addEventListener("pagehide", onSystemInterrupt);
  document.addEventListener("visibilitychange", onVisibilityChange);

  activeEdgeSwipeCleanup = () => {
    abortGesture(false);
    pageEl.removeEventListener("click", onClickCapture, true);
    pageEl.removeEventListener("pointerdown", onPointerDown);
    pageEl.removeEventListener("lostpointercapture", onLostPointerCapture);
    window.removeEventListener("blur", onSystemInterrupt);
    window.removeEventListener("pagehide", onSystemInterrupt);
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };
}

export function attachIosSheetDragDismiss(opts: {
  sheetEl: HTMLElement | null;
  backdropEl?: HTMLElement | null;
  scrollSelector?: string;
  headerSelector?: string;
  onBeforeDismiss?: () => boolean;
  onDismissed: () => void;
}): void {
  activeSheetDragCleanup?.();
  activeSheetDragCleanup = null;
  const {
    sheetEl,
    backdropEl,
    scrollSelector = ".ios-sheet-scroll, .modal-card",
    headerSelector = ".ios-sheet-header, .ios-sheet-grabber-zone, .v2-sheet-header, .v2-sheet-grabber-wrap, .modal-title",
    onBeforeDismiss = () => true,
    onDismissed,
  } = opts;
  if (!sheetEl) return;

  const HYSTERESIS = 8;
  const tracker = new VelocityTracker();
  let pointerId: number | null = null;
  let startX = 0;
  let startY = 0;
  let baseY = 0;
  let currentY = 0;
  let dragging = false;
  let decided = false;
  let startedInHeader = false;
  let activeSpring: SpringHandle | null = null;
  let isReleasingCapture = false;
  let dismissCommitted = false;
  let windowBound = false;

  const applyY = (y: number) => {
    const h = Math.max(1, sheetEl.clientHeight || 680);
    currentY = y;
    const visualY = y < 0 ? rubberBand(y, 260, 0.2) : y;
    sheetEl.style.transform = `translate3d(0, ${visualY.toFixed(1)}px, 0)`;
    if (backdropEl) {
      const p = Math.max(0, Math.min(1, y / h));
      backdropEl.style.opacity = String((1 - p).toFixed(3));
    }
  };

  const resetStyles = () => {
    currentY = 0;
    baseY = 0;
    sheetEl.style.transform = "";
    if (backdropEl) backdropEl.style.opacity = "";
  };

  const safeReleaseCapture = (pid: number) => {
    try {
      if (sheetEl.hasPointerCapture(pid)) {
        isReleasingCapture = true;
        sheetEl.releasePointerCapture(pid);
      }
    } catch {
      // ignore
    } finally {
      isReleasingCapture = false;
    }
  };

  const detachWindowListeners = () => {
    if (!windowBound) return;
    windowBound = false;
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", finish);
    window.removeEventListener("pointercancel", finish);
  };

  const attachWindowListeners = () => {
    if (windowBound) return;
    windowBound = true;
    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
  };

  const springHome = (velocity = 0) => {
    activeSpring = animateSpring({
      from: currentY,
      to: 0,
      velocity,
      dampingRatio: 0.86,
      response: 0.34,
      onUpdate: (v) => applyY(v),
      onComplete: () => {
        activeSpring = null;
        resetStyles();
      },
    });
  };

  const abortDrag = (animateHome = false) => {
    const pid = pointerId;
    pointerId = null;
    detachWindowListeners();
    if (pid !== null) safeReleaseCapture(pid);
    const wasDragging = dragging;
    dragging = false;
    decided = false;
    activeSpring?.cancel();
    activeSpring = null;
    if (animateHome && wasDragging && Math.abs(currentY) > 0.5 && !isIosReduceMotion()) {
      springHome(0);
    } else {
      resetStyles();
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 || pointerId !== null || dismissCommitted) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('input[type="range"], select, [data-no-sheet-drag], .orca-drag-handle')) return;
    const scrollEl = sheetEl.matches(scrollSelector)
      ? sheetEl
      : sheetEl.querySelector<HTMLElement>(scrollSelector);
    startedInHeader = Boolean(target?.closest(headerSelector));
    if (!startedInHeader && scrollEl) {
      if (scrollEl.scrollTop > 2) return;
      if (target?.closest("input, textarea") && document.activeElement === target) return;
    }
    sheetEl.classList.remove("just-opened");
    if (activeSpring) {
      const live = activeSpring.cancel();
      activeSpring = null;
      baseY = live.value;
      dragging = true;
      decided = true;
    } else {
      baseY = 0;
      dragging = false;
      decided = false;
    }
    pointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    tracker.reset();
    tracker.add(e.clientX, e.clientY);
    attachWindowListeners();
  };

  const onPointerMove = (e: PointerEvent) => {
    if (pointerId === null || e.pointerId !== pointerId) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (!decided) {
      if (Math.hypot(dx, dy) < HYSTERESIS) return;
      if (startedInHeader) {
        if (Math.abs(dy) >= Math.abs(dx) * 0.9) {
          decided = true;
          dragging = true;
        } else {
          pointerId = null;
          detachWindowListeners();
          return;
        }
      } else {
        const scrollEl = sheetEl.matches(scrollSelector)
          ? sheetEl
          : sheetEl.querySelector<HTMLElement>(scrollSelector);
        if (dy > 0 && dy > Math.abs(dx) * 1.25 && (!scrollEl || scrollEl.scrollTop <= 1)) {
          decided = true;
          dragging = true;
        } else {
          pointerId = null;
          detachWindowListeners();
          return;
        }
      }
      if (dragging) {
        try {
          sheetEl.setPointerCapture(e.pointerId);
        } catch {}
      }
    }
    if (!dragging) return;
    e.preventDefault();
    tracker.add(e.clientX, e.clientY);
    applyY(baseY + dy);
  };

  const finish = (e: PointerEvent) => {
    if (pointerId === null || e.pointerId !== pointerId) return;
    const pid = pointerId;
    pointerId = null;
    detachWindowListeners();
    safeReleaseCapture(pid);
    if (!dragging) {
      decided = false;
      return;
    }
    dragging = false;
    decided = false;
    const h = Math.max(1, sheetEl.clientHeight || 680);
    const { vy } = tracker.getVelocity();
    const projected = currentY + projectMomentum(vy, 0.992);
    const isCancel = e.type === "pointercancel";
    // Never dismiss on pointercancel; flick dismiss requires >= 44px downward pull
    const wantsDismiss =
      !isCancel &&
      currentY >= 44 &&
      (projected > h * 0.3 || (vy > 620 && projected > h * 0.25));
    if (wantsDismiss && !dismissCommitted) {
      if (!onBeforeDismiss()) {
        springHome(-vy * 0.2);
        return;
      }
      dismissCommitted = true;
      activeSpring = animateSpring({
        from: currentY,
        to: h + 40,
        velocity: Math.max(vy, 300),
        dampingRatio: 1.0,
        response: 0.28,
        onUpdate: (v) => applyY(v),
        onComplete: () => {
          activeSpring = null;
          resetStyles();
          onDismissed();
        },
      });
    } else {
      springHome(vy);
    }
  };

  const onLostPointerCapture = (e: PointerEvent) => {
    if (isReleasingCapture) return;
    if (pointerId !== null && e.pointerId === pointerId) {
      abortDrag(true);
    }
  };

  const onSystemInterrupt = () => {
    if (pointerId !== null || dragging || activeSpring || Math.abs(currentY) > 0.5) {
      abortDrag(false);
    }
  };

  const onVisibilityChange = () => {
    if (document.hidden) onSystemInterrupt();
  };

  sheetEl.addEventListener("pointerdown", onPointerDown);
  sheetEl.addEventListener("lostpointercapture", onLostPointerCapture);
  window.addEventListener("blur", onSystemInterrupt);
  window.addEventListener("pagehide", onSystemInterrupt);
  document.addEventListener("visibilitychange", onVisibilityChange);

  activeSheetDragCleanup = () => {
    abortDrag(false);
    sheetEl.removeEventListener("pointerdown", onPointerDown);
    sheetEl.removeEventListener("lostpointercapture", onLostPointerCapture);
    window.removeEventListener("blur", onSystemInterrupt);
    window.removeEventListener("pagehide", onSystemInterrupt);
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };
}

export function attachIosMoreDragReorder(opts: {
  primaryBox: HTMLElement | null;
  overflowBox: HTMLElement | null;
  onCommit: (primaryIds: IosRootTabId[], overflowIds: IosRootTabId[]) => void;
}): void {
  activeMoreDragCleanup?.();
  activeMoreDragCleanup = null;
  const { primaryBox, overflowBox, onCommit } = opts;
  if (!primaryBox || !overflowBox) return;

  activeMoreDragCleanup = attachIosSmoothTwoGroupDrag({
    zoneA: primaryBox,
    zoneB: overflowBox,
    scrollEl: primaryBox.closest<HTMLElement>(".ios-sheet-scroll, .ios-scroll"),
    rowSelector: ".orca-more-row",
    handleSelector: ".orca-drag-handle[data-drag-id]",
    getRowId: (r) => r.dataset.moreId,
    canDragRow: (r) => r.dataset.moreId !== "messages",
    minZoneACount: 2,
    maxZoneACount: 4,
    lockedZoneATopCount: 1,
    onCommit: (primaryIds, overflowIds) => {
      onCommit(primaryIds as IosRootTabId[], overflowIds as IosRootTabId[]);
    },
  });
}

export function bindIosScrollBehaviors(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>(".mobile-im-scroll, .ios-scroll").forEach((sc) => {
    const nav = sc.parentElement?.querySelector<HTMLElement>("[data-ios-scroll-nav]");
    if (nav && !nav.classList.contains("inline-fixed")) {
      const update = () => nav.classList.toggle("scrolled", sc.scrollTop > 22);
      update();
      sc.addEventListener("scroll", update, { passive: true });
    }
  });
  root.querySelectorAll<HTMLElement>("[data-ios-dismiss-kb]").forEach((sc) => {
    let lastTop = sc.scrollTop;
    sc.addEventListener(
      "scroll",
      () => {
        if (Math.abs(sc.scrollTop - lastTop) > 16) {
          lastTop = sc.scrollTop;
          const ae = document.activeElement;
          if (ae instanceof HTMLInputElement || ae instanceof HTMLTextAreaElement) {
            ae.blur();
          }
        }
      },
      { passive: true }
    );
  });
}

export function renderIosActionSheet(opts: {
  title: string;
  message?: string;
  confirmLabel: string;
  confirmId: string;
  cancelLabel: string;
  cancelId: string;
  destructive?: boolean;
}): string {
  const esc = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  return `
    <div class="ios-as-backdrop" data-ios-as-backdrop="1">
      <div class="ios-as-card">
        <div class="ios-as-head">
          <div class="ios-as-title">${esc(opts.title)}</div>
          ${opts.message ? `<div class="ios-as-msg">${esc(opts.message)}</div>` : ""}
        </div>
        <button id="${esc(opts.confirmId)}" class="ios-as-btn ${opts.destructive ? "destructive" : ""}" type="button">${esc(opts.confirmLabel)}</button>
      </div>
      <div class="ios-as-card">
        <button id="${esc(opts.cancelId)}" class="ios-as-btn cancel" type="button">${esc(opts.cancelLabel)}</button>
      </div>
    </div>
  `;
}
