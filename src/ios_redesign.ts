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
  folder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>`,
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
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`,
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
const IOS_QUOTA_DISPLAY_MODE_KEY = "maam.ios.quotaDisplayMode.v1";
const IOS_HIDDEN_PROVIDERS_KEY = "maam.ios.hiddenProviders.v1";
const IOS_CONTACTS_GROUP_MODE_KEY = "maam.ios.contactsGroupMode.v1";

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

export type IosContactsGroupMode = "platform" | "custom";

export function loadIosContactsGroupMode(): IosContactsGroupMode {
  try {
    return localStorage.getItem(IOS_CONTACTS_GROUP_MODE_KEY) === "custom" ? "custom" : "platform";
  } catch {
    return "platform";
  }
}

export function saveIosContactsGroupMode(mode: IosContactsGroupMode): void {
  try {
    localStorage.setItem(IOS_CONTACTS_GROUP_MODE_KEY, mode);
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
let activeChatSwipeCleanup: (() => void) | null = null;
let activeChatDragCleanup: (() => void) | null = null;
let closeOpenChatSwipeRow: (() => void) | null = null;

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

  const listeners: Array<() => void> = [];
  let activeSessionCleanup: (() => void) | null = null;

  const isReducedMotion = isIosReduceMotion;

  const getRows = (zone: HTMLElement): HTMLElement[] =>
    Array.from(zone.querySelectorAll<HTMLElement>(`:scope > ${rowSelector}`));

  const getIds = (zone: HTMLElement): string[] =>
    getRows(zone)
      .map((r) => getRowId(r))
      .filter((id): id is string => Boolean(id));

  const cancelRunningAnims = (el: HTMLElement) => {
    if (typeof el.getAnimations !== "function") return;
    for (const anim of el.getAnimations()) {
      if (anim.id === "ios-drag-flip") {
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
    // Sample presentation positions before retargeting an in-flight FLIP.
    for (const r of allRows) cancelRunningAnims(r);

    mutateDom();
    updateEmptyHints();

    if (dur <= 0) return;

    const updatedRows = [...getRows(zoneA), ...getRows(zoneB)];
    for (const r of updatedRows) {
      if (r === placeholderEl) continue;
      const prev = prevRowRects.get(r);
      if (!prev) continue;
      const next = r.getBoundingClientRect();
      const dy = prev.top - next.top;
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
      if (e.button !== 0 || !e.isPrimary) return;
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

      if (!rowEl.isConnected) return;
      const originalA = [...zoneA.childNodes];
      const originalB = [...zoneB.childNodes];
      const startRect = rowEl.getBoundingClientRect();
      const startPointerX = e.clientX;
      const startPointerY = e.clientY;
      const grabOffsetY = startPointerY - startRect.top;
      const initialIdsKey = `${getIds(zoneA).join(",")}|${getIds(zoneB).join(",")}`;

      // Create lifted floating clone following the finger
      const floating = rowEl.cloneNode(true) as HTMLElement;
      floating.inert = true;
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
        triggerIosHaptic("light");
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

      type TwoGroupCache = {
        midBoundary: number;
        topA: number;
        topB: number;
        heightsA: number[];
        heightsB: number[];
        scrollRect: DOMRect | null;
      };
      const geo: TwoGroupCache = {
        midBoundary: 0,
        topA: 0,
        topB: 0,
        heightsA: [],
        heightsB: [],
        scrollRect: null,
      };
      const refreshGeo = () => {
        const rectA = zoneA.getBoundingClientRect();
        const rectB = zoneB.getBoundingClientRect();
        geo.midBoundary = (rectA.bottom + rectB.top) / 2;
        geo.topA = rectA.top;
        geo.topB = rectB.top;
        geo.heightsA = getRows(zoneA)
          .filter((r) => r !== rowEl)
          .map((r) => r.offsetHeight || startRect.height);
        geo.heightsB = getRows(zoneB)
          .filter((r) => r !== rowEl)
          .map((r) => r.offsetHeight || startRect.height);
        geo.scrollRect = scrollEl ? scrollEl.getBoundingClientRect() : null;
      };
      refreshGeo();

      let pendingMoveX = startPointerX;
      let pendingMoveY = startPointerY;
      let moveRaf = 0;

      const positionFloating = (clientX: number, clientY: number) => {
        curTranslateX = dragRubberband(clientX - startPointerX, 20, 0.32);
        curTranslateY = clientY - grabOffsetY - startRect.top;
        floating.style.transform = `translate3d(${curTranslateX}px, ${curTranslateY}px, 0)`;
      };

      const evaluateDropPosition = (clientY: number) => {
        const dragCenterY = clientY - grabOffsetY + startRect.height / 2;

        let targetZone: HTMLElement = dragCenterY <= geo.midBoundary ? zoneA : zoneB;

        if (targetZone === zoneB && rowEl.parentElement === zoneA) {
          const remainingValidInA = getRows(zoneA).filter(
            (r) => r !== rowEl && minZoneAPredicate(r)
          );
          if (minZoneAPredicate(rowEl) && remainingValidInA.length < minZoneACount) {
            targetZone = zoneA;
          }
        }

        const otherRows = getRows(targetZone).filter((r) => r !== rowEl);
        const heights = targetZone === zoneA ? geo.heightsA : geo.heightsB;
        let insertIdx = otherRows.length;
        let accY = targetZone === zoneA ? geo.topA : geo.topB;
        for (let i = 0; i < otherRows.length; i++) {
          const rH = heights[i] || startRect.height;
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
        triggerIosHaptic("selection");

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
        refreshGeo();

        onLiveReorder?.(getIds(zoneA), getIds(zoneB));
      };

      const autoScrollLoop = () => {
        if (finished) return;
        if (scrollEl && geo.scrollRect) {
          const sr = geo.scrollRect;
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
              refreshGeo();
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
        pendingMoveX = ev.clientX;
        pendingMoveY = ev.clientY;
        lastClientY = ev.clientY;
        if (!moveRaf) {
          moveRaf = requestAnimationFrame(() => {
            moveRaf = 0;
            if (finished) return;
            positionFloating(pendingMoveX, pendingMoveY);
            evaluateDropPosition(pendingMoveY);
          });
        }
      };

      const teardownVisuals = (shouldCommit: boolean) => {
        if (settleTimer !== null) {
          window.clearTimeout(settleTimer);
          settleTimer = null;
        }
        cancelAnimationFrame(liftRaf);
        cancelAnimationFrame(rafAutoScroll);
        if (moveRaf) {
          cancelAnimationFrame(moveRaf);
          moveRaf = 0;
        }
        floating.remove();
        rowEl.classList.remove("is-placeholder");
        zoneA.classList.remove("is-drag-active");
        zoneB.classList.remove("is-drag-active");
        releaseIosAnimReason("two-group-drag");
        if (!shouldCommit) {
          zoneA.replaceChildren(...originalA);
          zoneB.replaceChildren(...originalB);
          updateEmptyHints();
          onLiveReorder?.(getIds(zoneA), getIds(zoneB));
        } else {
          const nextA = getIds(zoneA);
          const nextB = getIds(zoneB);
          const nextIdsKey = `${nextA.join(",")}|${nextB.join(",")}`;
          if (nextIdsKey !== initialIdsKey) {
            onCommit(nextA, nextB);
          }
        }
        flushDeferredIosRender();
      };

      acquireIosAnimReason("two-group-drag");

      const interrupt = () => activeSessionCleanup?.();
      const onOtherFinger = (ev: PointerEvent) => {
        if (!ev.isPrimary) interrupt();
      };
      const finish = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId || finished) return;
        finished = true;
        window.removeEventListener("blur", interrupt);
        window.removeEventListener("pointerdown", onOtherFinger, true);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", finish);
        window.removeEventListener("pointercancel", finish);
        cancelAnimationFrame(liftRaf);
        cancelAnimationFrame(rafAutoScroll);
        if (moveRaf) {
          cancelAnimationFrame(moveRaf);
          moveRaf = 0;
        }
        try {
          if (handle.hasPointerCapture(pointerId)) handle.releasePointerCapture(pointerId);
        } catch {}

        const cancelled = ev.type === "pointercancel";
        if (cancelled || isReducedMotion()) {
          activeSessionCleanup = null;
          teardownVisuals(!cancelled);
          return;
        }

        const liveEndRect = rowEl.getBoundingClientRect();
        const finalDx = liveEndRect.left - startRect.left;
        const finalDy = liveEndRect.top - startRect.top;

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
        requestAnimationFrame(() => {
          if (settled) return;
          floating.style.transform = `translate3d(${finalDx}px, ${finalDy}px, 0)`;
        });
        floating.addEventListener("transitionend", (te) => {
          if (te.propertyName === "transform" || te.propertyName === "scale") {
            finalizeSettle(true);
          }
        });
      };

      activeSessionCleanup = () => {
        activeSessionCleanup = null;
        finished = true;
        window.removeEventListener("blur", interrupt);
        window.removeEventListener("pointerdown", onOtherFinger, true);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", finish);
        window.removeEventListener("pointercancel", finish);
        try {
          if (handle.hasPointerCapture(pointerId)) handle.releasePointerCapture(pointerId);
        } catch {}
        teardownVisuals(false);
      };

      window.addEventListener("blur", interrupt);
      window.addEventListener("pointerdown", onOtherFinger, true);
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

const autoResizeLastValues = new WeakMap<HTMLTextAreaElement, string>();
const autoResizePendingRafs = new WeakMap<HTMLTextAreaElement, number>();

export function autoResizeChatInput(el: HTMLTextAreaElement | null): void {
  if (!el) return;
  const val = el.value;
  if (autoResizeLastValues.get(el) === val) return;
  if (autoResizePendingRafs.has(el)) return;
  const raf = requestAnimationFrame(() => {
    autoResizePendingRafs.delete(el);
    if (!el.isConnected) return;
    autoResizeLastValues.set(el, el.value);
    el.style.height = "auto";
    const sh = el.scrollHeight;
    const next = Math.min(136, Math.max(38, sh));
    const nextPx = `${next}px`;
    if (el.style.height !== nextPx) el.style.height = nextPx;
    const nextOverflow = sh > 136 ? "auto" : "hidden";
    if (el.style.overflowY !== nextOverflow) el.style.overflowY = nextOverflow;
  });
  autoResizePendingRafs.set(el, raf);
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

/** Capsule header used by chat settings and conversation sub-pages, matching the
 * group/direct room header (round glass back button, glass title capsule, optional
 * real action capsule). No filler button is rendered when there is no action. */
export function renderIosRoomNavbar(opts: IosRoomNavbarOptions): string {
  const esc = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const left =
    opts.leftHtml ??
    `<button ${opts.backId ? `id="${esc(opts.backId)}"` : ""} ${opts.backAttr ?? ""} type="button" aria-label="${esc(opts.backLabel)}" ${opts.disabled ? "disabled" : ""}>${IOS_ICONS.back}</button>`;
  return `
    <div class="im-room-top-fade" aria-hidden="true"></div>
    <div class="im-room im-room-pushed">
      ${left}
      <div class="im-room-title is-single"><strong>${esc(opts.title)}</strong></div>
      ${opts.rightHtml ?? `<span class="im-room-spacer" aria-hidden="true"></span>`}
    </div>
  `;
}

export interface IosRoomNavbarOptions {
  title: string;
  backLabel: string;
  backId?: string;
  backAttr?: string;
  leftHtml?: string;
  rightHtml?: string;
  disabled?: boolean;
}

// ----- Physics & Interactive Gesture Controllers (ported from Gemini final) -----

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
    while (this.samples.length > 1 && this.samples[0].t < cutoff) {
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
  const started = performance.now();
  let lastT = started;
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
    if (now - started >= 550 || (Math.abs(x - to) < 0.25 && Math.abs(v) < 4)) {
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

type NativeTabMessageWindow = Window & {
  webkit?: { messageHandlers?: { maamNativeTabs?: { postMessage: (payload: object) => void } } };
};

let lastSentNativePopProgress: number | null = null;
let pendingNativePopProgress: number | null | undefined = undefined;
let nativePopProgressRaf = 0;

function flushNativePopProgress(progress: number | null): void {
  if (progress === null) {
    if (lastSentNativePopProgress === null) return;
    lastSentNativePopProgress = null;
  } else {
    const quantized = Math.round(Math.max(0, Math.min(1, progress)) * 200) / 200;
    if (
      lastSentNativePopProgress !== null &&
      quantized > 0 &&
      quantized < 1 &&
      Math.abs(quantized - lastSentNativePopProgress) < 0.005
    ) {
      return;
    }
    lastSentNativePopProgress = quantized;
    progress = quantized;
  }
  try {
    (window as NativeTabMessageWindow).webkit?.messageHandlers?.maamNativeTabs?.postMessage({
      action: "popProgress",
      progress,
    });
  } catch {
    // ignore outside native WKWebView host
  }
}

export function sendIosNativeTabPopProgress(progress: number | null): void {
  if (progress === null || progress <= 0.002 || progress >= 0.998) {
    if (nativePopProgressRaf) {
      cancelAnimationFrame(nativePopProgressRaf);
      nativePopProgressRaf = 0;
    }
    pendingNativePopProgress = undefined;
    flushNativePopProgress(progress === null ? null : progress <= 0.002 ? 0 : 1);
    return;
  }
  pendingNativePopProgress = progress;
  if (!nativePopProgressRaf) {
    nativePopProgressRaf = requestAnimationFrame(() => {
      nativePopProgressRaf = 0;
      const next = pendingNativePopProgress;
      pendingNativePopProgress = undefined;
      if (next !== undefined) {
        flushNativePopProgress(next);
      }
    });
  }
}

let lastSentNativeReduceMotion: boolean | null = null;

export function syncIosNativeReduceMotion(enabled: boolean): void {
  const next = Boolean(enabled);
  if (lastSentNativeReduceMotion === next) return;
  lastSentNativeReduceMotion = next;
  try {
    (window as NativeTabMessageWindow).webkit?.messageHandlers?.maamNativeTabs?.postMessage({
      action: "reduceMotion",
      enabled: next,
    });
  } catch {
    // ignore outside native WKWebView host
  }
}

export function triggerIosHaptic(style: "selection" | "light" | "medium" = "light"): void {
  try {
    (window as NativeTabMessageWindow).webkit?.messageHandlers?.maamNativeTabs?.postMessage({
      action: "haptic",
      style,
    });
  } catch {
    // ignore outside native WKWebView host
  }
}

interface ActivePageTransition {
  pageEl: HTMLElement;
  underPageEl: HTMLElement | null;
  backdropEl: HTMLElement | null;
  cancel: () => number;
}

interface ActivePopTarget {
  pageEl: HTMLElement;
  backdropEl: HTMLElement | null;
  underPageEl: HTMLElement | null;
  popsToRoot: boolean;
}

interface ActiveSheetTarget {
  sheetEl: HTMLElement;
  backdropEl: HTMLElement | null;
}

let activePageTransition: ActivePageTransition | null = null;
let activePopTarget: ActivePopTarget | null = null;
let activeSheetTarget: ActiveSheetTarget | null = null;
let prevIosStackKeys: string[] = [];
let suppressNextPushAnim = false;
let popAnimationRunning = false;

const iosAnimReasons = new Set<string>();
function acquireIosAnimReason(reason: string): void {
  iosAnimReasons.add(reason);
}
function releaseIosAnimReason(reason: string): void {
  iosAnimReasons.delete(reason);
}

// Per-page single active spring handle so any new gesture interrupts in-flight springs cleanly (P1-3).
type PageSpringEntry = {
  mode: "pop" | "push";
  cancel: () => { value: number; velocity: number };
};
const activePageSpringMap = new WeakMap<HTMLElement, PageSpringEntry>();

function cancelPageActiveSpring(pageEl: HTMLElement): { value: number; velocity: number; mode: "pop" | "push" } | null {
  const entry = activePageSpringMap.get(pageEl);
  if (!entry) return null;
  activePageSpringMap.delete(pageEl);
  const res = entry.cancel();
  return { ...res, mode: entry.mode };
}

function ensureIosBackdropScrim(backdropEl: HTMLElement | null): HTMLElement | null {
  if (!backdropEl) return null;
  let scrim = backdropEl.querySelector<HTMLElement>(":scope > .ios-sheet-scrim");
  if (!scrim) {
    const bg = window.getComputedStyle(backdropEl).backgroundColor || "rgba(0, 0, 0, 0.36)";
    scrim = document.createElement("div");
    scrim.className = "ios-sheet-scrim";
    scrim.setAttribute("aria-hidden", "true");
    scrim.style.backgroundColor = bg;
    backdropEl.classList.add("has-ios-scrim");
    backdropEl.prepend(scrim);
  }
  return scrim;
}

export function skipNextIosPushAnim(): void {
  suppressNextPushAnim = true;
}

export function resetIosPushStack(): void {
  prevIosStackKeys = [];
  suppressNextPushAnim = false;
}

function readLiveTranslateX(el: HTMLElement): number {
  try {
    const tf = window.getComputedStyle(el).transform;
    if (!tf || tf === "none") return 0;
    if (typeof DOMMatrixReadOnly !== "undefined") {
      const m = new DOMMatrixReadOnly(tf);
      return Number.isFinite(m.m41) ? m.m41 : 0;
    }
    const match = tf.match(/matrix\(([^)]+)\)/);
    if (match) {
      const parts = match[1].split(",").map((s) => parseFloat(s.trim()));
      return Number.isFinite(parts[4]) ? parts[4] : 0;
    }
  } catch {
    // fallback
  }
  return 0;
}

function getOrderedIosPushedPages(root: ParentNode = document): HTMLElement[] {
  const shell = root.querySelector<HTMLElement>(".wx-mobile") ?? (root instanceof HTMLElement ? root : document.body);
  if (!shell) return [];
  const raw = Array.from(
    shell.querySelectorAll<HTMLElement>(
      ".ios-pushed-page, .inline-modal.ios-fullscreen-modal > .modal-card"
    )
  ).filter((el) => {
    if (el.closest(".ios-sheet-modal")) return false;
    return el.offsetWidth > 0 || el.getClientRects().length > 0;
  });
  return raw
    .map((el, order) => {
      const parentModal = el.parentElement?.classList.contains("inline-modal") ? el.parentElement : null;
      const zSelf = parseInt(window.getComputedStyle(el).zIndex || "0", 10) || 0;
      const zParent = parentModal ? parseInt(window.getComputedStyle(parentModal).zIndex || "0", 10) || 0 : 0;
      return { el, z: Math.max(zSelf, zParent), order };
    })
    .sort((a, b) => (a.z !== b.z ? a.z - b.z : a.order - b.order))
    .map((item) => item.el);
}

export function findIosTopPushedPage(root: ParentNode = document): HTMLElement | null {
  const pages = getOrderedIosPushedPages(root);
  return pages.length > 0 ? pages[pages.length - 1] : null;
}

export function findIosUnderPage(pageEl: HTMLElement | null): HTMLElement | null {
  if (!pageEl) return null;
  const pages = getOrderedIosPushedPages(document);
  const idx = pages.indexOf(pageEl);
  if (idx > 0) {
    return pages[idx - 1];
  }
  return document.querySelector<HTMLElement>(".wx-mobile > .mobile-im-body");
}

export function findIosBackdropForPage(pageEl: HTMLElement | null): HTMLElement | null {
  if (!pageEl) return null;
  const prev = pageEl.previousElementSibling;
  if (prev instanceof HTMLElement && prev.classList.contains("ios-pushed-backdrop")) {
    return prev;
  }
  const parent = pageEl.parentElement;
  if (parent && parent.classList.contains("inline-modal")) {
    const inner = parent.querySelector<HTMLElement>(":scope > .ios-pushed-backdrop");
    if (inner) return inner;
    if (parent.classList.contains("ios-fullscreen-modal")) {
      const autoBackdrop = document.createElement("div");
      autoBackdrop.className = "ios-pushed-backdrop";
      parent.insertBefore(autoBackdrop, pageEl);
      return autoBackdrop;
    }
  }
  return null;
}

function hasHorizontalScrollConflict(
  target: EventTarget | null,
  boundary: HTMLElement,
  localX: number
): boolean {
  let cur: Element | null =
    target instanceof Element ? target : target instanceof Node ? target.parentElement : null;
  while (cur && cur !== boundary) {
    if (cur.matches('input[type="range"], select, [data-no-edge-swipe], .orca-drag-handle, .mob-drag-handle')) {
      return true;
    }
    if (cur.matches("input, textarea, [contenteditable='true']")) {
      if (document.activeElement === cur || localX > 22) {
        return true;
      }
    }
    if (cur.matches('[data-ios-hscroll="1"], pre, code, table, .md-table-wrap, .md-code-block, .code-block-wrap')) {
      if (localX > 24) {
        return true;
      }
    }
    cur = cur.parentElement;
  }
  return false;
}

export function captureIosMotion(root: HTMLElement, tab: string) {
  const previous = root.querySelector<HTMLElement>(".mobile-im-body");
  const checked = new Set<string>();
  const key = (node: HTMLElement) => {
    const row = node.parentElement?.dataset;
    return row?.imChat ?? row?.chatSelectKey ?? (row?.iosMsTogglePid + ":" + row?.iosMsToggleUuid);
  };
  const marks = ".im-item[aria-pressed=true] > .im-check, .ios-check.checked";
  root.querySelectorAll<HTMLElement>(marks).forEach(el => checked.add(key(el)));
  const hadDock = !!root.querySelector(".im-tools");
  const hadTray = !!root.querySelector(".chat-tray-panel");
  const oldScroll = new Map<string, number>();
  root.querySelectorAll<HTMLElement>("[data-ios-page-key] > .ios-scroll, #ios-more-scroll").forEach(sc => {
    oldScroll.set(sc.id || sc.parentElement!.dataset.iosPageKey!, sc.scrollTop);
  });
  return () => {
    const body = root.querySelector<HTMLElement>(".mobile-im-body");
    if (!body) return;
    body.dataset.iosRoot = tab;
    const tabChanged = previous?.dataset.iosRoot && previous.dataset.iosRoot !== tab;
    if (tabChanged && !root.querySelector(".ios-pushed-page")) {
      body.animate([{ opacity: 0.7 }, { opacity: 1 }], { duration: 130, easing: "ease-out" });
    }
    const dock = body.querySelector<HTMLElement>(".im-tools");
    if (dock && hadDock) dock.style.animation = "none";
    if (hadTray) root.querySelectorAll<HTMLElement>(".chat-tray-panel, .chat-tray-item")
      .forEach(el => el.style.animation = "none");
    root.querySelectorAll<HTMLElement>(marks).forEach(el => {
      if (checked.has(key(el)) || isIosReduceMotion()) el.style.animation = "none";
    });
    if (previous && hadDock !== !!dock && !tabChanged && !isIosReduceMotion()) {
      const dx = dock ? -35 : 35;
      body.querySelectorAll<HTMLElement>(".im-item > :is(.im-face, .im-body)").forEach(el => {
        el.animate([{ transform: 'translateX(' + dx + 'px)' }, { transform: "none" }],
          { duration: 190, easing: IOS_DRAG_SPRING_EASE });
      });
    }
    root.querySelectorAll<HTMLElement>("[data-ios-page-key] > .ios-scroll, #ios-more-scroll").forEach(sc => {
      const top = oldScroll.get(sc.id || sc.parentElement!.dataset.iosPageKey!);
      if (top) sc.scrollTop = top;
    });
  };
}

export function syncIosPushTransitions(root: HTMLElement): void {
  const pages = getOrderedIosPushedPages(root);
  const keys = pages.map(
    (p, idx) => p.dataset.iosPageKey || p.id || `ios-page-${idx}`
  );
  const prevKeys = prevIosStackKeys;
  prevIosStackKeys = keys;

  // Keep covered pages inert so screen readers / Tab / stray taps target only the top layer
  const shellBody = root.querySelector<HTMLElement>(".wx-mobile > .mobile-im-body");
  if (shellBody && !root.querySelector(".im-actions")) {
    if (pages.length > 0) shellBody.setAttribute("inert", "");
    else shellBody.removeAttribute("inert");
  }
  pages.forEach((p, idx) => {
    if (idx < pages.length - 1) p.setAttribute("inert", "");
    else p.removeAttribute("inert");
  });

  if (suppressNextPushAnim) {
    suppressNextPushAnim = false;
    return;
  }

  if (pages.length === 0) return;
  const topPage = pages[pages.length - 1];
  const topKey = keys[keys.length - 1];
  const isNewPush = !prevKeys.includes(topKey) && pages.length >= prevKeys.length;
  if (!isNewPush) return;

  const underEl = pages.length > 1 ? pages[pages.length - 2] : shellBody;
  const backdropEl = findIosBackdropForPage(topPage);
  const reduceMotion = isIosReduceMotion();

  activePageTransition?.cancel();
  activePageTransition = null;

  if (typeof topPage.animate !== "function") return;

  const anims: Animation[] = [];
  if (reduceMotion) {
    anims.push(
      topPage.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 150,
        easing: "ease-out",
      })
    );
    if (backdropEl) {
      anims.push(
        backdropEl.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 150,
          easing: "ease-out",
        })
      );
    }
  } else {
    const ease = "cubic-bezier(0.32, 0.72, 0, 1)";
    const duration = 280;
    anims.push(
      topPage.animate(
        [
          { transform: "translate3d(100%, 0, 0)" },
          { transform: "translate3d(0, 0, 0)" },
        ],
        { duration, easing: ease }
      )
    );
    if (underEl) {
      anims.push(
        underEl.animate(
          [{ transform: "translate3d(0, 0, 0)" }, { transform: "translate3d(-28%, 0, 0)" }],
          { duration, easing: ease }
        )
      );
    }
    if (backdropEl) {
      anims.push(
        backdropEl.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration,
          easing: "ease-out",
        })
      );
    }
  }

  let finished = false;
  acquireIosAnimReason("push-transition");
  topPage.classList.add("ios-anim-active");
  underEl?.classList.add("ios-anim-active");
  const finishCleanup = () => {
    if (finished) return;
    finished = true;
    topPage.classList.remove("ios-anim-active");
    underEl?.classList.remove("ios-anim-active");
    releaseIosAnimReason("push-transition");
    if (activePageTransition?.pageEl === topPage) {
      activePageTransition = null;
    }
    flushDeferredIosRender();
  };
  anims[0]?.finished.then(finishCleanup, finishCleanup);

  activePageTransition = {
    pageEl: topPage,
    underPageEl: underEl,
    backdropEl,
    cancel: () => {
      const liveX = readLiveTranslateX(topPage);
      finished = true;
      topPage.classList.remove("ios-anim-active");
      underEl?.classList.remove("ios-anim-active");
      releaseIosAnimReason("push-transition");
      for (const a of anims) {
        try {
          a.cancel();
        } catch {}
      }
      if (activePageTransition?.pageEl === topPage) {
        activePageTransition = null;
      }
      return liveX;
    },
  };
}

export function animateIosPopOut(
  onCommitPop: () => void,
  opts?: {
    pageEl?: HTMLElement | null;
    backdropEl?: HTMLElement | null;
    underPageEl?: HTMLElement | null;
    popsToRoot?: boolean;
  }
): Promise<void> {
  if (popAnimationRunning) {
    return Promise.resolve();
  }
  const pageEl = opts?.pageEl ?? activePopTarget?.pageEl ?? findIosTopPushedPage();
  if (!pageEl || !pageEl.isConnected) {
    suppressNextPushAnim = true;
    onCommitPop();
    return Promise.resolve();
  }
  const underPageEl = opts?.underPageEl ?? activePopTarget?.underPageEl ?? findIosUnderPage(pageEl);
  const backdropEl = opts?.backdropEl ?? activePopTarget?.backdropEl ?? findIosBackdropForPage(pageEl);
  const popsToRoot =
    opts?.popsToRoot ??
    activePopTarget?.popsToRoot ??
    Boolean(underPageEl?.classList.contains("mobile-im-body"));

  let startX = 0;
  if (activePageTransition?.pageEl === pageEl) {
    startX = activePageTransition.cancel();
  } else {
    startX = Math.max(0, readLiveTranslateX(pageEl));
  }

  if (isIosReduceMotion()) {
    popAnimationRunning = true;
    suppressNextPushAnim = true;
    const finish = () => {
      popAnimationRunning = false;
      sendIosNativeTabPopProgress(null);
      onCommitPop();
    };
    if (typeof pageEl.animate === "function") {
      const a = pageEl.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 140,
        easing: "ease-out",
        fill: "forwards",
      });
      backdropEl?.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 140,
        easing: "ease-out",
        fill: "forwards",
      });
      return a.finished.then(finish, finish);
    }
    finish();
    return Promise.resolve();
  }

  popAnimationRunning = true;
  acquireIosAnimReason("pop-out");
  const w = Math.max(1, pageEl.clientWidth || window.innerWidth);
  pageEl.classList.add("is-swiping");
  underPageEl?.classList.add("is-swiping-under");

  return new Promise<void>((resolve) => {
    let done = false;
    const settleCommittedStyles = () => {
      // Keep outgoing page parked offscreen until render() unmounts it (prevents 1-frame snap-back flash)
      pageEl.style.transform = `translate3d(${w}px, 0, 0)`;
      pageEl.style.boxShadow = "";
      pageEl.style.pointerEvents = "none";
      if (backdropEl) backdropEl.style.opacity = "0";
      if (underPageEl) {
        underPageEl.classList.remove("is-swiping-under");
        underPageEl.style.transform = "";
      }
    };

    const spring = animateSpring({
      from: startX,
      to: w,
      velocity: 0,
      dampingRatio: 1.0,
      response: 0.19,
      onUpdate: (x) => {
        const clamped = Math.max(0, Math.min(w, x));
        const p = clamped / w;
        pageEl.style.transform = `translate3d(${clamped.toFixed(1)}px, 0, 0)`;
        if (underPageEl) {
          underPageEl.style.transform = `translate3d(${(-28 * (1 - p)).toFixed(2)}%, 0, 0)`;
        }
        if (backdropEl) {
          backdropEl.style.opacity = String(Math.max(0, 1 - p).toFixed(3));
        }
        if (popsToRoot) {
          sendIosNativeTabPopProgress(p);
        }
      },
      onComplete: () => {
        if (done) return;
        done = true;
        popAnimationRunning = false;
        releaseIosAnimReason("pop-out");
        if (activePageTransition?.pageEl === pageEl) {
          activePageTransition = null;
        }
        suppressNextPushAnim = true;
        settleCommittedStyles();
        pageEl.classList.remove("is-swiping");
        if (popsToRoot) lastSentNativePopProgress = null;
        onCommitPop();
        flushDeferredIosRender();
        resolve();
      },
    });

    activePageTransition = {
      pageEl,
      underPageEl,
      backdropEl,
      cancel: () => {
        const live = spring.cancel();
        done = true;
        popAnimationRunning = false;
        releaseIosAnimReason("pop-out");
        if (activePageTransition?.pageEl === pageEl) {
          activePageTransition = null;
        }
        resolve();
        return live.value;
      },
    };
  });
}

export function animateIosSheetDismiss(
  sheetEl: HTMLElement | null,
  backdropEl: HTMLElement | null,
  onDismissed: () => void
): Promise<void> {
  if (!sheetEl || !sheetEl.isConnected) {
    onDismissed();
    return Promise.resolve();
  }
  if (sheetEl.dataset.iosClosing === "1") return Promise.resolve();
  sheetEl.dataset.iosClosing = "1";
  const finish = () => {
    delete sheetEl.dataset.iosClosing;
    releaseIosAnimReason("sheet-dismiss");
    onDismissed();
    flushDeferredIosRender();
  };
  if (typeof sheetEl.animate !== "function") {
    finish();
    return Promise.resolve();
  }
  acquireIosAnimReason("sheet-dismiss");
  const reduce = isIosReduceMotion();
  const dur = reduce ? 130 : 230;
  const anim = sheetEl.animate(
    reduce
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [{ transform: sheetEl.style.transform || "translate3d(0, 0, 0)" }, { transform: "translate3d(0, 100%, 0)" }],
    { duration: dur, easing: reduce ? "ease-out" : "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" }
  );
  if (backdropEl) {
    const wrapsSheet = backdropEl.contains(sheetEl);
    if (wrapsSheet) {
      const scrim = ensureIosBackdropScrim(backdropEl);
      if (scrim) {
        scrim.animate([{ opacity: scrim.style.opacity || "1" }, { opacity: 0 }], {
          duration: reduce ? 130 : 190,
          easing: "ease-out",
          fill: "forwards",
        });
      }
    } else {
      backdropEl.animate([{ opacity: backdropEl.style.opacity || "1" }, { opacity: 0 }], {
        duration: reduce ? 130 : 190,
        easing: "ease-out",
        fill: "forwards",
      });
    }
  }
  return anim.finished.then(finish, finish);
}

export function animateIosTopSheetDismiss(onDismissed: () => void): Promise<void> {
  const sheetEl =
    activeSheetTarget?.sheetEl ??
    document.querySelector<HTMLElement>(".inline-modal.ios-sheet-modal > .modal-card");
  const backdropEl =
    activeSheetTarget?.backdropEl ??
    document.querySelector<HTMLElement>(".inline-modal.ios-sheet-modal");
  return animateIosSheetDismiss(sheetEl, backdropEl, onDismissed);
}

export function animateIosActionSheetDismiss(
  backdropEl: HTMLElement | null,
  onDismissed: () => void
): Promise<void> {
  if (!backdropEl || !backdropEl.isConnected) {
    onDismissed();
    return Promise.resolve();
  }
  if (backdropEl.dataset.iosDragged) {
    onDismissed();
    return Promise.resolve();
  }
  const stack = backdropEl.querySelector<HTMLElement>(".ios-action-stack");
  if (stack) return animateIosSheetDismiss(stack, backdropEl, onDismissed);
  if (backdropEl.dataset.iosClosing === "1") return Promise.resolve();
  backdropEl.dataset.iosClosing = "1";
  const finish = () => {
    delete backdropEl.dataset.iosClosing;
    releaseIosAnimReason("action-sheet-dismiss");
    onDismissed();
    flushDeferredIosRender();
  };
  if (typeof backdropEl.animate !== "function") {
    finish();
    return Promise.resolve();
  }
  acquireIosAnimReason("action-sheet-dismiss");
  const reduce = isIosReduceMotion();
  const dur = reduce ? 120 : 200;
  const cards = Array.from(backdropEl.querySelectorAll<HTMLElement>(".ios-as-card"));
  cards.forEach((card) => {
    card.animate(
      reduce
        ? [{ opacity: 1 }, { opacity: 0 }]
        : [{ transform: "translate3d(0, 0, 0)" }, { transform: "translate3d(0, 100%, 0)" }],
      { duration: dur, easing: reduce ? "ease-out" : "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" }
    );
  });
  const scrim = ensureIosBackdropScrim(backdropEl);
  if (scrim) {
    const bgAnim = scrim.animate([{ opacity: scrim.style.opacity || "1" }, { opacity: 0 }], {
      duration: dur,
      easing: "ease-out",
      fill: "forwards",
    });
    return bgAnim.finished.then(finish, finish);
  }
  finish();
  return Promise.resolve();
}

export function animateIosPopoverDismiss(
  backdropEl: HTMLElement | null,
  onDismissed: () => void
): Promise<void> {
  if (!backdropEl || !backdropEl.isConnected) {
    onDismissed();
    return Promise.resolve();
  }
  if (backdropEl.dataset.iosClosing === "1") return Promise.resolve();
  backdropEl.dataset.iosClosing = "1";
  const finish = () => {
    delete backdropEl.dataset.iosClosing;
    onDismissed();
  };
  const pop =
    backdropEl.classList.contains("im-round")
      ? backdropEl
      : backdropEl.querySelector<HTMLElement>(".ios-popover") ??
        (backdropEl.nextElementSibling instanceof HTMLElement &&
        backdropEl.nextElementSibling.classList.contains("ios-popover")
          ? backdropEl.nextElementSibling
          : null);
  if (!pop || typeof pop.animate !== "function") {
    finish();
    return Promise.resolve();
  }
  const reduce = isIosReduceMotion();
  const anim = pop.animate(
    reduce
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [
          { opacity: 1, transform: "scale(1) translate3d(0, 0, 0)" },
          { opacity: 0, transform: "scale(0.93) translate3d(0, -4px, 0)" },
        ],
    { duration: 120, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "forwards" }
  );
  return anim.finished.then(finish, finish);
}

let deferredRenderCallback: (() => void) | null = null;
let deferredRenderSafetyTimer = 0;
let iosScrollActiveUntil = 0;
let iosScrollIdleTimer = 0;

export function markIosScrollActive(windowMs = 140): void {
  iosScrollActiveUntil = Math.max(iosScrollActiveUntil, performance.now() + windowMs);
  if (iosScrollIdleTimer) {
    window.clearTimeout(iosScrollIdleTimer);
  }
  iosScrollIdleTimer = window.setTimeout(() => {
    iosScrollIdleTimer = 0;
    iosScrollActiveUntil = 0;
    flushDeferredIosRender();
  }, windowMs + 10);
}

export function clearIosScrollDefer(): void {
  iosScrollActiveUntil = 0;
  if (iosScrollIdleTimer) {
    window.clearTimeout(iosScrollIdleTimer);
    iosScrollIdleTimer = 0;
  }
}

export function isIosGestureOrAnimActive(): boolean {
  return (
    popAnimationRunning ||
    activePageTransition !== null ||
    iosAnimReasons.size > 0 ||
    Boolean(document.querySelector(".is-swiping, .ios-sheet-dragging, .ios-drag-floating, [data-ios-closing]"))
  );
}

function hasActiveIosInteraction(): boolean {
  return isIosGestureOrAnimActive() || performance.now() < iosScrollActiveUntil;
}

export function flushDeferredIosRender(): void {
  if (!deferredRenderCallback) return;
  if (hasActiveIosInteraction()) return;
  if (deferredRenderSafetyTimer) {
    window.clearTimeout(deferredRenderSafetyTimer);
    deferredRenderSafetyTimer = 0;
  }
  const cb = deferredRenderCallback;
  deferredRenderCallback = null;
  queueMicrotask(cb);
}

export function deferIosRender(render: () => void): boolean {
  if (!hasActiveIosInteraction()) {
    if (deferredRenderSafetyTimer) {
      window.clearTimeout(deferredRenderSafetyTimer);
      deferredRenderSafetyTimer = 0;
    }
    deferredRenderCallback = null;
    return false;
  }
  deferredRenderCallback = render;
  if (!deferredRenderSafetyTimer) {
    deferredRenderSafetyTimer = window.setTimeout(() => {
      deferredRenderSafetyTimer = 0;
      const cb = deferredRenderCallback;
      deferredRenderCallback = null;
      if (cb) cb();
    }, 700);
  }
  return true;
}

export function detachIosGestures(): void {
  activeEdgeSwipeCleanup?.();
  activeEdgeSwipeCleanup = null;
  activeSheetDragCleanup?.();
  activeSheetDragCleanup = null;
  activeMoreDragCleanup?.();
  activeMoreDragCleanup = null;
  activePlatformDragCleanup?.();
  activePlatformDragCleanup = null;
  activeChatSwipeCleanup?.();
  activeChatSwipeCleanup = null;
  activeChatDragCleanup?.();
  activeChatDragCleanup = null;
  closeOpenChatSwipeRow = null;
  activePopTarget = null;
  activeSheetTarget = null;
}

// WebKit can cancel the implicit pointer stream when a nested scroll view takes
// capture. Use one stream per contact: Touch Events on iPhone, Pointer Events
// for mouse/pen. Attach non-passive touchmove ONLY while a candidate touch is active
// so non-edge vertical scrolling stays 100% on WKWebView's compositor thread.
function bindIosPan(el: HTMLElement, pan: {
  start: (target: Element, x: number, y: number) => boolean;
  move: (dx: number, dy: number) => "wait" | "reject" | "drag";
  end: (cancelled: boolean, vx: number, vy: number) => void;
}): () => void {
  const tracker = new VelocityTracker();
  let id: number | null = null;
  let x0 = 0, y0 = 0;
  let dragging = false;
  let blockClick = false;
  let moveRaf = 0;
  let pendingDx = 0;
  let pendingDy = 0;
  let touchMoveAttached = false;

  const flushMove = () => {
    if (moveRaf) {
      cancelAnimationFrame(moveRaf);
      moveRaf = 0;
    }
    if (id === null) return;
    const state = pan.move(pendingDx, pendingDy);
    if (state === "reject") {
      id = null;
      detachTouchMove();
    } else if (state === "drag") {
      dragging = true;
    }
  };

  const onTouchMove = (e: TouchEvent) => {
    if (id === null || e.touches.length !== 1) return;
    const t = e.touches[0];
    if (t.identifier !== id) return;
    tracker.add(t.clientX, t.clientY);
    pendingDx = t.clientX - x0;
    pendingDy = t.clientY - y0;
    if (!dragging) {
      const state = pan.move(pendingDx, pendingDy);
      if (state === "reject") {
        id = null;
        detachTouchMove();
        return;
      }
      if (state === "drag") {
        dragging = true;
        if (e.cancelable) e.preventDefault();
      }
      return;
    }
    if (e.cancelable) e.preventDefault();
    if (!moveRaf) {
      moveRaf = requestAnimationFrame(() => {
        moveRaf = 0;
        if (id === null) return;
        const state = pan.move(pendingDx, pendingDy);
        if (state === "reject") {
          id = null;
          detachTouchMove();
        }
      });
    }
  };

  const ac = new AbortController();
  const listen = { signal: ac.signal, capture: true };

  const attachTouchMove = () => {
    if (touchMoveAttached) return;
    touchMoveAttached = true;
    el.addEventListener("touchmove", onTouchMove, { capture: true, passive: false });
  };
  const detachTouchMove = () => {
    if (!touchMoveAttached) return;
    touchMoveAttached = false;
    el.removeEventListener("touchmove", onTouchMove, true);
  };

  const start = (target: EventTarget | null, key: number, x: number, y: number, isTouch: boolean) => {
    if (id !== null || !(target instanceof Element)) return;
    blockClick = false;
    if (!pan.start(target, x, y)) return;
    id = key;
    x0 = x;
    y0 = y;
    pendingDx = 0;
    pendingDy = 0;
    tracker.reset();
    tracker.add(x, y);
    if (isTouch) attachTouchMove();
  };
  const movePointer = (e: PointerEvent, key: number, x: number, y: number) => {
    if (id !== key) return;
    tracker.add(x, y);
    pendingDx = x - x0;
    pendingDy = y - y0;
    if (!dragging) {
      const state = pan.move(pendingDx, pendingDy);
      if (state === "reject") {
        id = null;
        return;
      }
      if (state === "drag") {
        dragging = true;
        if (e.cancelable) e.preventDefault();
      }
      return;
    }
    if (e.cancelable) e.preventDefault();
    if (!moveRaf) {
      moveRaf = requestAnimationFrame(() => {
        moveRaf = 0;
        if (id === null) return;
        const state = pan.move(pendingDx, pendingDy);
        if (state === "reject") id = null;
      });
    }
  };
  const end = (cancelled: boolean, point?: Touch | PointerEvent) => {
    if (id === null) return;
    if (moveRaf && !cancelled && dragging) {
      flushMove();
    } else if (moveRaf) {
      cancelAnimationFrame(moveRaf);
      moveRaf = 0;
    }
    id = null;
    detachTouchMove();
    if (!dragging) return;
    dragging = false;
    blockClick = true;
    if (point) tracker.add(point.clientX, point.clientY);
    const { vx, vy } = tracker.getVelocity();
    pan.end(cancelled, vx, vy);
  };
  const interrupt = () => end(true);
  window.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) interrupt();
  }, { ...listen, passive: true });
  el.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    start(e.target, t.identifier, t.clientX, t.clientY, true);
  }, { ...listen, passive: true });
  el.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0];
    if (t?.identifier === id) end(false, t);
  }, listen);
  el.addEventListener("touchcancel", interrupt, listen);
  el.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "touch" && e.isPrimary && e.button === 0) {
      start(e.target, e.pointerId, e.clientX, e.clientY, false);
    }
  }, listen);
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "touch") movePointer(e, e.pointerId, e.clientX, e.clientY);
  }, listen);
  window.addEventListener("pointerup", (e) => {
    if (e.pointerType !== "touch" && e.pointerId === id) end(false, e);
  }, listen);
  window.addEventListener("pointercancel", (e) => {
    if (e.pointerType !== "touch" && e.pointerId === id) interrupt();
  }, listen);
  el.addEventListener("click", (e) => {
    if (!blockClick || e.detail === 0) return;
    e.preventDefault();
    e.stopPropagation();
  }, listen);
  window.addEventListener("blur", interrupt, listen);
  window.addEventListener("pagehide", interrupt, listen);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) interrupt();
  }, listen);
  return () => {
    if (moveRaf) {
      cancelAnimationFrame(moveRaf);
      moveRaf = 0;
    }
    detachTouchMove();
    ac.abort();
  };
}

function blurIosEditor(): void {
  const ae = document.activeElement;
  if (ae instanceof HTMLTextAreaElement || ae instanceof HTMLInputElement) ae.blur();
}

function hasSwipeLeftPushConflict(target: EventTarget | null, boundary: HTMLElement): boolean {
  if (window.getSelection()?.toString()) return true;
  let cur: Element | null =
    target instanceof Element ? target : target instanceof Node ? target.parentElement : null;
  while (cur && cur !== boundary) {
    if (
      cur.matches(
        'button, a, input, textarea, select, [contenteditable="true"], .im-room, .group-composer, .chat-composer-shell, .ios-composer, .chat-tray-panel, [data-no-edge-swipe], [data-no-swipe-details], [data-ios-hscroll="1"], pre, code, table, .md-table-wrap, .md-code-block, .code-block-wrap, .orca-drag-handle, .mob-drag-handle'
      )
    ) {
      return true;
    }
    cur = cur.parentElement;
  }
  return false;
}

export function attachIosEdgeSwipeBack(opts: {
  pageEl: HTMLElement | null;
  backdropEl?: HTMLElement | null;
  underPageEl?: HTMLElement | null;
  popsToRoot?: boolean;
  canSwipe?: () => boolean;
  onBeforePop?: () => boolean;
  onCommitPop: () => void;
  swipeLeftPush?: {
    canPush?: () => boolean;
    createPreview: () => {
      pageEl: HTMLElement;
      backdropEl: HTMLElement | null;
      cleanup: () => void;
    } | null;
    onCommitPush: () => void;
  };
}): void {
  activeEdgeSwipeCleanup?.();
  activeEdgeSwipeCleanup = null;
  activePopTarget = null;
  const { pageEl, canSwipe = () => true, onBeforePop = () => true, swipeLeftPush } = opts;
  if (!pageEl) return;
  const backdropEl = opts.backdropEl ?? findIosBackdropForPage(pageEl);
  const underPageEl = opts.underPageEl ?? findIosUnderPage(pageEl);
  const popsToRoot = opts.popsToRoot ?? Boolean(underPageEl?.classList.contains("mobile-im-body"));
  activePopTarget = { pageEl, backdropEl, underPageEl, popsToRoot };

  let spring: SpringHandle | null = null;
  let width = 1, base = 0, lockOffsetX = 0, current = 0, peak = 0;
  let tracking = false, committed = false, crossed = false;
  let reduced = false;
  let gestureMode: "pop" | "push" = "pop";
  let pushPreview: { pageEl: HTMLElement; backdropEl: HTMLElement | null; cleanup: () => void } | null = null;

  const apply = (x: number) => {
    current = Math.max(0, Math.min(width, x));
    const p = current / width;
    if (reduced) pageEl.style.opacity = String(1 - p);
    else {
      pageEl.style.transform = `translate3d(${current}px, 0, 0)`;
      if (underPageEl) underPageEl.style.transform = `translate3d(${-28 * (1 - p)}%, 0, 0)`;
    }
    if (backdropEl) backdropEl.style.opacity = String(1 - p);
    if (popsToRoot) sendIosNativeTabPopProgress(p);
  };
  const applyPush = (px: number) => {
    current = Math.max(0, Math.min(width, px));
    const p = current / width;
    if (!pushPreview) return;
    if (reduced) {
      pushPreview.pageEl.style.opacity = String(p);
    } else {
      pushPreview.pageEl.style.transform = `translate3d(${(1 - p) * width}px, 0, 0)`;
      pageEl.style.transform = `translate3d(${-28 * p}%, 0, 0)`;
    }
    if (pushPreview.backdropEl) pushPreview.backdropEl.style.opacity = String(p);
  };
  const reset = () => {
    releaseIosAnimReason("edge-swipe");
    releaseIosAnimReason("edge-swipe-push");
    pageEl.classList.remove("is-swiping", "is-swiping-under");
    underPageEl?.classList.remove("is-swiping-under");
    if (underPageEl) underPageEl.style.transform = "";
    if (pushPreview) {
      const pv = pushPreview;
      pushPreview = null;
      pv.pageEl.classList.remove("is-swiping");
      pv.cleanup();
    }
    if (committed) {
      if (gestureMode === "push") pageEl.style.transform = "";
      return;
    }
    pageEl.style.transform = "";
    pageEl.style.opacity = "";
    if (backdropEl) backdropEl.style.opacity = "";
    if (popsToRoot) sendIosNativeTabPopProgress(null);
  };
  const unbind = bindIosPan(pageEl, {
    start(target, x) {
      if (committed || popAnimationRunning) return false;
      const rect = pageEl.getBoundingClientRect();
      const local = x - rect.left;
      const edgeWidth = Math.min(44, Math.max(32, rect.width * 0.11));
      const rightEdgeWidth = Math.min(112, Math.max(84, rect.width * 0.28));
      const inFlightSpring = activePageSpringMap.get(pageEl);
      if (inFlightSpring?.mode === "push" && pushPreview && swipeLeftPush) {
        // Mid-rebound re-grab: seamlessly interrupt the running push spring from its live position.
        const prev = cancelPageActiveSpring(pageEl);
        spring = null;
        gestureMode = "push";
        width = Math.max(1, rect.width);
        reduced = isIosReduceMotion();
        base = prev ? Math.max(0, Math.min(width, prev.value)) : current;
        current = base;
        peak = base;
        tracking = true;
        crossed = base >= width * 0.36;
        lockOffsetX = 0;
        acquireIosAnimReason("edge-swipe-push");
        pushPreview.pageEl.classList.add("is-swiping");
        pageEl.classList.add("is-swiping-under");
        return true;
      }
      if (local <= edgeWidth) {
        if (!canSwipe() || hasHorizontalScrollConflict(target, pageEl, local)) return false;
        // Cancel any conflicting spring (e.g., push rebound) before starting pop.
        const prev = cancelPageActiveSpring(pageEl);
        spring = null;
        if (prev?.mode === "push" && pushPreview) {
          const pv = pushPreview;
          pushPreview = null;
          pv.pageEl.classList.remove("is-swiping");
          pv.cleanup();
          pageEl.classList.remove("is-swiping-under");
          pageEl.style.transform = "";
        }
        gestureMode = "pop";
        width = Math.max(1, rect.width);
        reduced = isIosReduceMotion();
        if (prev?.mode === "pop" && prev.value > 0.5) {
          base = Math.max(0, Math.min(width, prev.value));
          current = base;
          peak = base;
          tracking = true;
          crossed = base >= width * 0.38;
          lockOffsetX = 0;
          acquireIosAnimReason("edge-swipe");
          pageEl.classList.add("is-swiping");
          underPageEl?.classList.add("is-swiping-under");
          return true;
        }
      } else if (
        swipeLeftPush &&
        local >= rect.width - rightEdgeWidth &&
        (swipeLeftPush.canPush?.() ?? true) &&
        !hasSwipeLeftPushConflict(target, pageEl)
      ) {
        const prev = cancelPageActiveSpring(pageEl);
        spring = null;
        if (prev?.mode === "pop") {
          pageEl.classList.remove("is-swiping");
          underPageEl?.classList.remove("is-swiping-under");
          if (underPageEl) underPageEl.style.transform = "";
          if (backdropEl) backdropEl.style.opacity = "";
          if (popsToRoot) sendIosNativeTabPopProgress(null);
          pageEl.style.transform = "";
        }
        gestureMode = "push";
      } else {
        return false;
      }
      width = Math.max(1, rect.width);
      reduced = isIosReduceMotion();
      tracking = crossed = false;
      lockOffsetX = 0;
      current = 0;
      peak = 0;
      return true;
    },
    move(dx, dy) {
      if (gestureMode === "push") {
        if (!tracking) {
          if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) >= 8) return "reject";
          if (dx > 5 || (Math.abs(dy) >= 10 && -dx < Math.abs(dy) * 1.5)) return "reject";
          if (dx > -12 || -dx < Math.abs(dy) * 1.5) return "wait";
          if (!(swipeLeftPush?.canPush?.() ?? true)) return "reject";
          const created = pushPreview ?? (swipeLeftPush?.createPreview() ?? null);
          if (!created) return "reject";
          pushPreview = created;
          tracking = true;
          lockOffsetX = -dx;
          base = 0;
          peak = 0;
          acquireIosAnimReason("edge-swipe-push");
          pushPreview.pageEl.classList.add("is-swiping");
          pageEl.classList.add("is-swiping-under");
        }
        applyPush(base + (-dx - lockOffsetX));
        peak = Math.max(peak, current);
        if (!crossed && current >= width * 0.36) {
          crossed = true;
          triggerIosHaptic("selection");
        } else if (current < width * 0.28) crossed = false;
        return "drag";
      }
      if (!tracking) {
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) >= 8) return "reject";
        if (dx < -5 || (Math.abs(dy) >= 10 && dx < Math.abs(dy) * 1.5)) return "reject";
        if (dx < 12 || dx < Math.abs(dy) * 1.5) return "wait";
        tracking = true;
        lockOffsetX = dx;
        base = cancelPageActiveSpring(pageEl)?.value ?? (spring?.cancel().value ?? 0);
        spring = null;
        if (activePageTransition?.pageEl === pageEl) base = activePageTransition.cancel();
        peak = base;
        acquireIosAnimReason("edge-swipe");
        pageEl.classList.add("is-swiping");
        underPageEl?.classList.add("is-swiping-under");
      }
      apply(base + (dx - lockOffsetX));
      peak = Math.max(peak, current);
      if (!crossed && current >= width * 0.38) {
        crossed = true;
        triggerIosHaptic("selection");
      } else if (current < width * 0.3) crossed = false;
      return "drag";
    },
    end(cancelled, vx) {
      tracking = false;
      if (gestureMode === "push") {
        // P1-3: Physical velocity projection (140ms lookahead) replaces brittle peak-current < 12.
        const forwardV = -vx;
        const projected = current + forwardV * 0.14;
        const fastForward = current >= 24 && forwardV > 550;
        const fastReverse = forwardV < -320;
        committed =
          !cancelled &&
          !fastReverse &&
          (projected > width * 0.42 || fastForward) &&
          (swipeLeftPush?.canPush?.() ?? true);
        if (committed) blurIosEditor();
        const complete = () => {
          spring = null;
          activePageSpringMap.delete(pageEl);
          if (committed) {
            suppressNextPushAnim = true;
            // Remove preview after synchronous commit render so there is no 1-frame flash.
            const pv = pushPreview;
            pushPreview = null;
            releaseIosAnimReason("edge-swipe-push");
            pageEl.classList.remove("is-swiping-under");
            pageEl.style.transform = "";
            swipeLeftPush?.onCommitPush();
            pv?.cleanup();
          } else {
            reset();
          }
          flushDeferredIosRender();
        };
        const to = committed ? width : 0;
        if (reduced && pushPreview) {
          const startOp = Math.max(0, Math.min(1, current / width));
          const endOp = committed ? 1 : 0;
          if (typeof pushPreview.pageEl.animate === "function") {
            const anim = pushPreview.pageEl.animate([{ opacity: startOp }, { opacity: endOp }], {
              duration: 120,
              easing: "ease-out",
              fill: "forwards",
            });
            pushPreview.backdropEl?.animate([{ opacity: startOp }, { opacity: endOp }], {
              duration: 120,
              easing: "ease-out",
              fill: "forwards",
            });
            anim.finished.then(complete, complete);
            return;
          }
          applyPush(to);
          complete();
          return;
        }
        const handle = animateSpring({
          from: current,
          to,
          velocity: committed ? -vx : Math.max(0, -vx),
          dampingRatio: committed ? 1 : 0.92,
          response: 0.19,
          onUpdate: applyPush,
          onComplete: complete,
        });
        spring = handle;
        activePageSpringMap.set(pageEl, { mode: "push", cancel: () => handle.cancel() });
        return;
      }
      // P1-3: Physical velocity projection (140ms lookahead) for edge swipe-back.
      const projected = current + vx * 0.14;
      const fastForward = current >= 24 && vx > 550;
      const fastReverse = vx < -320;
      committed =
        !cancelled &&
        !fastReverse &&
        (projected > width * 0.42 || fastForward) &&
        canSwipe() &&
        onBeforePop();
      // Blurring mid-drag can steal the touch stream as WebKit resizes.
      if (committed) blurIosEditor();
      const complete = () => {
        spring = null;
        activePageSpringMap.delete(pageEl);
        reset();
        if (committed) {
          suppressNextPushAnim = true;
          if (popsToRoot) lastSentNativePopProgress = null;
          opts.onCommitPop();
        }
        flushDeferredIosRender();
      };
      const to = committed ? width : 0;
      if (reduced) {
        const startOpacity = Math.max(0, Math.min(1, 1 - current / width));
        const endOpacity = committed ? 0 : 1;
        if (typeof pageEl.animate === "function") {
          const anim = pageEl.animate([{ opacity: startOpacity }, { opacity: endOpacity }], {
            duration: 120,
            easing: "ease-out",
            fill: "forwards",
          });
          backdropEl?.animate([{ opacity: startOpacity }, { opacity: endOpacity }], {
            duration: 120,
            easing: "ease-out",
            fill: "forwards",
          });
          anim.finished.then(
            () => {
              anim.cancel();
              apply(to);
              complete();
            },
            () => {
              apply(to);
              complete();
            }
          );
          return;
        }
        apply(to);
        complete();
        return;
      }
      const handle = animateSpring({
        from: current, to, velocity: committed ? vx : Math.min(0, vx),
        dampingRatio: committed ? 1 : 0.92, response: 0.19, onUpdate: apply, onComplete: complete,
      });
      spring = handle;
      activePageSpringMap.set(pageEl, { mode: "pop", cancel: () => handle.cancel() });
    },
  });
  activeEdgeSwipeCleanup = () => {
    unbind();
    cancelPageActiveSpring(pageEl);
    spring?.cancel();
    reset();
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
  activeSheetTarget = null;
  const {
    sheetEl, backdropEl,
    scrollSelector = ".ios-sheet-scroll, .modal-card, .im-group-list, .ios-as-card",
    headerSelector = ".ios-sheet-header, .ios-sheet-grabber-zone, .v2-sheet-header, .v2-sheet-grabber-wrap, .modal-title",
    onBeforeDismiss = () => true,
  } = opts;
  if (!sheetEl) return;
  activeSheetTarget = { sheetEl, backdropEl: backdropEl ?? null };
  let spring: SpringHandle | null = null;
  let height = 1, base = 0, lockOffsetY = 0, current = 0, peak = 0;
  let tracking = false, committed = false, header = false, reduced = false;
  let scroll: HTMLElement | null = null;
  let scrimEl: HTMLElement | null = null;
  const wrapsSheet = Boolean(backdropEl && backdropEl.contains(sheetEl));
  const apply = (y: number) => {
    current = y;
    const p = Math.max(0, Math.min(1, y / height));
    if (reduced) {
      sheetEl.style.opacity = String(1 - p);
    } else {
      sheetEl.style.transform = `translate3d(0, ${y < 0 ? rubberBand(y, 260, 0.2) : y}px, 0)`;
    }
    if (backdropEl) {
      if (wrapsSheet) {
        if (scrimEl) scrimEl.style.opacity = String(1 - p);
      } else {
        backdropEl.style.opacity = String(1 - p);
      }
    }
  };
  const reset = () => {
    releaseIosAnimReason("sheet-drag");
    sheetEl.classList.remove("ios-sheet-dragging");
    if (committed) return;
    sheetEl.style.transform = "";
    sheetEl.style.opacity = "";
    if (backdropEl) {
      backdropEl.style.opacity = "";
    }
    if (scrimEl) {
      scrimEl.style.opacity = "";
    }
  };
  const unbind = bindIosPan(sheetEl, {
    start(target) {
      if (committed || sheetEl.dataset.iosClosing || target.closest("input, textarea, select, [data-no-sheet-drag], .orca-drag-handle")) return false;
      header = Boolean(target.closest(headerSelector));
      scroll = target.closest<HTMLElement>(scrollSelector);
      if (!header && scroll && scroll.scrollTop > 1) return false;
      height = Math.max(1, sheetEl.offsetHeight);
      if (wrapsSheet && backdropEl) {
        scrimEl = ensureIosBackdropScrim(backdropEl);
      }
      tracking = false;
      lockOffsetY = 0;
      reduced = isIosReduceMotion();
      return true;
    },
    move(dx, dy) {
      if (!tracking) {
        if (Math.hypot(dx, dy) < 7) return "wait";
        if (Math.abs(dy) < Math.abs(dx) * 1.2 || (!header && (dy <= 0 || (scroll?.scrollTop ?? 0) > 1))) return "reject";
        tracking = true;
        lockOffsetY = dy;
        base = spring?.cancel().value ?? 0;
        spring = null;
        peak = base;
        acquireIosAnimReason("sheet-drag");
        sheetEl.classList.add("ios-sheet-dragging");
        sheetEl.classList.remove("just-opened");
        backdropEl?.classList.remove("animate-in");
      }
      apply(base + (dy - lockOffsetY));
      peak = Math.max(peak, current);
      return "drag";
    },
    end(cancelled, _vx, vy) {
      tracking = false;
      const projected = current + vy * 0.14;
      const fastDown = current >= 28 && vy > 520;
      const fastUp = vy < -320;
      committed =
        !cancelled &&
        !fastUp &&
        current >= 32 &&
        (projected > height * 0.36 || fastDown) &&
        onBeforeDismiss();
      if (committed) blurIosEditor();
      const complete = () => {
        spring = null;
        reset();
        if (committed) opts.onDismissed();
        flushDeferredIosRender();
      };
      const to = committed ? height + 48 : 0;
      if (reduced) { apply(to); complete(); return; }
      spring = animateSpring({
        from: current, to, velocity: committed ? Math.max(vy, 300) : Math.min(vy, 0),
        dampingRatio: committed ? 1 : 0.89, response: 0.2, onUpdate: apply, onComplete: complete,
      });
    },
  });
  activeSheetDragCleanup = () => {
    unbind();
    spring?.cancel();
    reset();
  };
}

// Group the action and cancel cards so both track the same finger distance.
// Route dismissal through the existing non-destructive Cancel handler.
export function attachIosActionSheetDrag(backdrop: HTMLElement): void {
  const cancel = backdrop.querySelector<HTMLButtonElement>(".ios-as-btn.cancel");
  if (!cancel) return;
  let stack = backdrop.querySelector<HTMLElement>(":scope > .ios-action-stack");
  if (!stack) {
    stack = document.createElement("div");
    stack.className = "ios-action-stack";
    stack.append(...backdrop.children);
    backdrop.append(stack);
  }
  const onBackdropClick = (ev: MouseEvent) => {
    if (ev.target !== backdrop) return;
    ev.preventDefault();
    ev.stopPropagation();
    if (backdrop.dataset.iosAsDismissable === "1") {
      if (cancel.disabled || backdrop.dataset.iosDismissing === "1") return;
      backdrop.dataset.iosDismissing = "1";
      cancel.click();
    } else {
      backdrop.classList.remove("ios-as-shake");
      void backdrop.offsetWidth;
      backdrop.classList.add("ios-as-shake");
    }
  };
  backdrop.addEventListener("click", onBackdropClick);
  attachIosSheetDragDismiss({
    sheetEl: stack, backdropEl: backdrop, onBeforeDismiss: () => !cancel.disabled,
    onDismissed: () => {
      backdrop.dataset.iosDragged = "1";
      cancel.click();
    },
  });
  const prevCleanup = activeSheetDragCleanup;
  activeSheetDragCleanup = () => {
    backdrop.removeEventListener("click", onBackdropClick);
    prevCleanup?.();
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

export interface IosChatListSnapshot {
  rows: Map<string, number>;
  headers: Set<string>;
}

export function captureIosChatRowRects(listEl: HTMLElement | null): IosChatListSnapshot {
  const rows = new Map<string, number>();
  const headers = new Set<string>();
  if (!listEl) return { rows, headers };
  listEl.querySelectorAll<HTMLElement>(".im-entry[data-chat-entry-id]").forEach((el) => {
    const id = el.dataset.chatEntryId;
    if (id) rows.set(id, el.getBoundingClientRect().top);
  });
  listEl.querySelectorAll<HTMLElement>(".msg-group-header[data-ios-msg-group]").forEach((el) => {
    const key = el.dataset.iosMsgGroup;
    if (key) headers.add(key);
  });
  return { rows, headers };
}

export function animateIosChatListFlip(
  listEl: HTMLElement | null,
  prev: IosChatListSnapshot,
  movedId?: string
): void {
  if (!listEl || prev.rows.size === 0) return;
  const reduced = isIosReduceMotion();
  if (reduced) {
    if (movedId) {
      const target = Array.from(listEl.querySelectorAll<HTMLElement>(".im-entry[data-chat-entry-id]")).find(
        (el) => el.dataset.chatEntryId === movedId
      );
      if (target && typeof target.animate === "function") {
        target.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 150, easing: "ease-out" });
      }
    }
    return;
  }

  listEl.querySelectorAll<HTMLElement>(".msg-group-header[data-ios-msg-group]").forEach((hdr) => {
    const key = hdr.dataset.iosMsgGroup;
    if (key && !prev.headers.has(key) && typeof hdr.animate === "function") {
      hdr.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
    }
  });

  listEl.querySelectorAll<HTMLElement>(".im-entry[data-chat-entry-id]").forEach((el) => {
    const id = el.dataset.chatEntryId;
    if (!id) return;
    const prevTop = prev.rows.get(id);
    if (prevTop === undefined) return;
    const nextTop = el.getBoundingClientRect().top;
    const dy = prevTop - nextTop;
    if (Math.abs(dy) <= 0.5 || typeof el.animate !== "function") return;
    const isMoved = Boolean(movedId && id === movedId);
    if (isMoved) el.classList.add("is-pin-moving");
    const anim = el.animate(
      [
        { transform: `translate3d(0, ${dy}px, 0)` },
        { transform: "translate3d(0, 0, 0)" },
      ],
      { duration: isMoved ? 340 : 300, easing: IOS_DRAG_SPRING_EASE }
    );
    anim.id = "ios-drag-flip";
    if (isMoved) {
      const cleanup = () => el.classList.remove("is-pin-moving");
      anim.onfinish = cleanup;
      anim.oncancel = cleanup;
    }
  });
}

/**
 * Unified quota percentage semantics matching Rust backend:
 * - `acc.quotaPercent` is REMAINING percent (0 = depleted, 100 = full).
 * - `acc.quotaDetail.planUsedPercent` is USED percent (0 = untouched, 100 = depleted).
 */
export function resolveAccountQuotaPercents(acc: {
  authState?: string;
  quotaPercent?: number | null;
  quotaDetail?: { planUsedPercent?: number | null } | null;
}): { usedPct: number | null; remainingPct: number | null } {
  if (acc.authState === "logged_out") {
    return { usedPct: null, remainingPct: null };
  }
  const detailUsed =
    typeof acc.quotaDetail?.planUsedPercent === "number" &&
    Number.isFinite(acc.quotaDetail.planUsedPercent)
      ? Math.max(0, Math.min(100, Math.round(acc.quotaDetail.planUsedPercent)))
      : null;
  const rawRemaining =
    typeof acc.quotaPercent === "number" && Number.isFinite(acc.quotaPercent)
      ? Math.max(0, Math.min(100, Math.round(acc.quotaPercent)))
      : null;
  const usedPct =
    detailUsed !== null
      ? detailUsed
      : rawRemaining !== null
        ? 100 - rawRemaining
        : null;
  const remainingPct =
    rawRemaining !== null
      ? rawRemaining
      : detailUsed !== null
        ? 100 - detailUsed
        : null;
  return { usedPct, remainingPct };
}

export function attachIosChatSwipePin(opts: {
  listEl: HTMLElement | null;
  scrollEl: HTMLElement | null;
  onTogglePin: (entryId: string) => void;
  onSuppressClick?: (durationMs: number) => void;
}): void {
  activeChatSwipeCleanup?.();
  activeChatSwipeCleanup = null;
  closeOpenChatSwipeRow = null;
  const { listEl, scrollEl, onTogglePin, onSuppressClick } = opts;
  if (!listEl) return;

  let openEntry: HTMLElement | null = null;
  let openOffset = 0;
  let openSpring: SpringHandle | null = null;

  let activeEntry: HTMLElement | null = null;
  let activeFg: HTMLElement | null = null;
  let activeActions: HTMLElement | null = null;
  let activeBtn: HTMLButtonElement | null = null;
  let cachedActionWidth = 0;
  let actionWidth = 88;
  let startX = 0;
  let baseOffset = 0;
  let lockOffsetX = 0;
  let currentOffset = 0;
  let tracking = false;
  let crossedThreshold = false;
  let reduced = false;

  const getParts = (entry: HTMLElement) => ({
    fg: entry.querySelector<HTMLElement>(":scope > .im-entry-foreground"),
    actions: entry.querySelector<HTMLElement>(":scope > .im-entry-actions"),
    btn: entry.querySelector<HTMLButtonElement>(".im-swipe-action"),
  });

  const applyOffset = (
    entry: HTMLElement,
    offset: number,
    parts?: { fg: HTMLElement | null; actions: HTMLElement | null; btn: HTMLButtonElement | null }
  ) => {
    const { fg, actions, btn } = parts ?? getParts(entry);
    if (!fg || !actions) return;
    if (offset >= -0.25) {
      fg.style.transform = "";
      actions.setAttribute("aria-hidden", "true");
      if (btn) btn.tabIndex = -1;
      entry.classList.remove("is-open");
    } else {
      fg.style.transform = `translate3d(${offset.toFixed(1)}px, 0, 0)`;
      actions.setAttribute("aria-hidden", "false");
      if (btn) btn.tabIndex = 0;
      entry.classList.add("is-open");
    }
  };

  const animateEntryTo = (
    entry: HTMLElement,
    from: number,
    to: number,
    velocity: number,
    isOpenTarget: boolean
  ) => {
    if (openSpring && openEntry === entry) {
      openSpring.cancel();
      openSpring = null;
    }
    const finish = () => {
      applyOffset(entry, to);
      if (isOpenTarget) {
        openEntry = entry;
        openOffset = to;
      } else if (openEntry === entry) {
        openEntry = null;
        openOffset = 0;
      }
    };
    if (isIosReduceMotion() || Math.abs(to - from) < 0.5) {
      finish();
      return;
    }
    openEntry = entry;
    const handle = animateSpring({
      from,
      to,
      velocity,
      dampingRatio: 0.92,
      response: 0.24,
      onUpdate: (v) => {
        const clamped = Math.min(0, v);
        openOffset = clamped;
        applyOffset(entry, clamped);
      },
      onComplete: () => {
        if (openSpring === handle) openSpring = null;
        finish();
      },
    });
    openSpring = handle;
  };

  const closeOpenEntry = (instant = false) => {
    if (!openEntry) return;
    const target = openEntry;
    const from = openOffset;
    if (openSpring) {
      openSpring.cancel();
      openSpring = null;
    }
    if (instant || isIosReduceMotion()) {
      openEntry = null;
      openOffset = 0;
      applyOffset(target, 0);
      return;
    }
    animateEntryTo(target, from, 0, 0, false);
  };

  closeOpenChatSwipeRow = () => closeOpenEntry(false);

  const ac = new AbortController();
  const sig = { signal: ac.signal };

  const onActionClick = (ev: MouseEvent) => {
    const target = ev.target instanceof Element ? ev.target.closest<HTMLElement>("[data-ios-swipe-pin-id]") : null;
    if (!target) return;
    ev.preventDefault();
    ev.stopPropagation();
    const id = target.dataset.iosSwipePinId;
    if (!id) return;
    triggerIosHaptic("light");
    closeOpenEntry(true);
    onSuppressClick?.(280);
    onTogglePin(id);
  };
  listEl.addEventListener("click", onActionClick, { ...sig, capture: true });

  const onTapOutside = (ev: MouseEvent) => {
    if (!openEntry) return;
    const t = ev.target instanceof Element ? ev.target : null;
    if (t?.closest("[data-ios-swipe-pin-id]")) return;
    ev.preventDefault();
    ev.stopPropagation();
    closeOpenEntry(false);
    onSuppressClick?.(240);
  };
  listEl.addEventListener("click", onTapOutside, { ...sig, capture: true });

  const onScroll = () => {
    if (openEntry && !tracking) closeOpenEntry(false);
  };
  scrollEl?.addEventListener("scroll", onScroll, { ...sig, passive: true });

  const unbindPan = bindIosPan(listEl, {
    start(target, x) {
      if (document.querySelector(".ios-drag-floating")) return false;
      if (target.closest(".mob-drag-handle, input, textarea, select, [data-ios-swipe-pin-id]")) return false;
      const entry = target.closest<HTMLElement>(".im-entry[data-chat-entry-id]");
      if (!entry) return false;
      const { fg, actions, btn } = getParts(entry);
      if (!fg || !actions) return false;

      if (openEntry && openEntry !== entry) {
        closeOpenEntry(false);
        onSuppressClick?.(240);
      }

      activeEntry = entry;
      activeFg = fg;
      activeActions = actions;
      activeBtn = btn;
      actionWidth = cachedActionWidth || 88;
      startX = x;
      reduced = isIosReduceMotion();
      tracking = false;
      lockOffsetX = 0;
      crossedThreshold = false;
      if (openEntry === entry) {
        if (openSpring) {
          baseOffset = openSpring.cancel().value;
          openSpring = null;
        } else {
          baseOffset = openOffset;
        }
      } else {
        baseOffset = 0;
      }
      currentOffset = baseOffset;
      return true;
    },
    move(dx, dy) {
      if (!activeEntry || !activeFg || !activeActions) return "reject";
      if (!tracking) {
        if (Math.hypot(dx, dy) < 7) return "wait";
        // Preserve system left-edge swipe back & vertical scrolling
        if (startX <= 28 && dx > 0) return "reject";
        if (Math.abs(dx) < Math.abs(dy) * 1.35) return "reject";
        if (baseOffset >= -0.5 && dx > 0) return "reject";
        tracking = true;
        lockOffsetX = dx;
        if (!cachedActionWidth && activeBtn) {
          cachedActionWidth = Math.max(84, activeBtn.offsetWidth || 88);
          actionWidth = cachedActionWidth;
        }
        activeEntry.classList.add("is-swiping");
      }
      const raw = baseOffset + (dx - lockOffsetX);
      let next: number;
      if (raw >= 0) {
        next = 0;
      } else if (raw < -actionWidth) {
        const over = -(raw + actionWidth);
        next = -actionWidth - rubberBand(over, 96, 0.42);
      } else {
        next = raw;
      }
      currentOffset = next;
      if (!crossedThreshold && next <= -actionWidth * 0.55) {
        crossedThreshold = true;
        triggerIosHaptic("selection");
      }
      applyOffset(activeEntry, next, { fg: activeFg, actions: activeActions, btn: activeBtn });
      return "drag";
    },
    end(cancelled, vx) {
      const entry = activeEntry;
      const parts = { fg: activeFg, actions: activeActions, btn: activeBtn };
      activeEntry = null;
      activeFg = null;
      activeActions = null;
      activeBtn = null;
      tracking = false;
      if (!entry) return;
      entry.classList.remove("is-swiping");
      onSuppressClick?.(260);
      const shouldOpen =
        !cancelled &&
        vx <= 220 &&
        (currentOffset <= -actionWidth * 0.42 || (currentOffset <= -18 && vx < -280));
      const to = shouldOpen ? -actionWidth : 0;
      if (shouldOpen && !crossedThreshold) {
        triggerIosHaptic("selection");
      }
      if (reduced) {
        applyOffset(entry, to, parts);
        if (shouldOpen) {
          openEntry = entry;
          openOffset = to;
        } else if (openEntry === entry) {
          openEntry = null;
          openOffset = 0;
        }
        return;
      }
      animateEntryTo(entry, currentOffset, to, vx, shouldOpen);
    },
  });

  activeChatSwipeCleanup = () => {
    unbindPan();
    ac.abort();
    if (openSpring) {
      openSpring.cancel();
      openSpring = null;
    }
    if (openEntry) {
      applyOffset(openEntry, 0);
      openEntry = null;
      openOffset = 0;
    }
    if (closeOpenChatSwipeRow) closeOpenChatSwipeRow = null;
  };
}

export function attachIosChatDragReorder(opts: {
  listEl: HTMLElement | null;
  scrollEl: HTMLElement | null;
  onCommit: (origVisibleIds: string[], nextVisibleIds: string[]) => void;
  onSuppressClick?: (durationMs: number) => void;
}): void {
  activeChatDragCleanup?.();
  activeChatDragCleanup = null;
  const { listEl, scrollEl, onCommit, onSuppressClick } = opts;
  if (!listEl) return;

  const ac = new AbortController();
  let activeSessionAbort: (() => void) | null = null;

  const getAllEntries = (): HTMLElement[] =>
    Array.from(listEl.children).filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el.classList.contains("im-entry") && Boolean(el.dataset.chatEntryId)
    );

  const getGroupSiblings = (pinned: boolean): HTMLElement[] =>
    getAllEntries().filter((el) => (el.dataset.chatPinned === "1") === pinned);

  const cancelRowFlip = (el: HTMLElement) => {
    if (typeof el.getAnimations !== "function") return;
    for (const anim of el.getAnimations()) {
      if (anim.id === "ios-drag-flip") anim.cancel();
    }
  };

  const flipSiblings = (siblings: HTMLElement[], placeholder: HTMLElement, mutate: () => void) => {
    const dur = isIosReduceMotion() ? 0 : 255;
    const prevTops = new Map<HTMLElement, number>();
    for (const s of siblings) prevTops.set(s, s.getBoundingClientRect().top);
    for (const s of siblings) cancelRowFlip(s);
    mutate();
    if (dur <= 0) return;
    for (const s of siblings) {
      if (s === placeholder) continue;
      const prev = prevTops.get(s);
      if (prev === undefined) continue;
      const dy = prev - s.getBoundingClientRect().top;
      if (Math.abs(dy) > 0.5 && typeof s.animate === "function") {
        const anim = s.animate(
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

  const startSession = (
    handle: HTMLElement,
    isTouch: boolean,
    contactId: number,
    startX: number,
    startY: number
  ) => {
    const rowEl = handle.closest<HTMLElement>(".im-entry[data-chat-entry-id]");
    if (!rowEl || rowEl.parentElement !== listEl) return;
    const pinned = handle.dataset.mobChatPinned === "1";

    activeSessionAbort?.();
    activeSessionAbort = null;

    let lifted = false;
    let finished = false;
    let liftTimer: number | null = null;
    let liftRaf = 0;
    let autoScrollRaf = 0;
    let settleTimer: number | null = null;

    let floating: HTMLElement | null = null;
    let startRect = rowEl.getBoundingClientRect();
    let grabOffsetY = startY - startRect.top;
    let lastClientX = startX;
    let lastClientY = startY;
    let origChildren: ChildNode[] = [];
    let origVisibleIds: string[] = [];
    let lastSlotIdx = -1;
    let moveRaf = 0;
    let pendingCx = startX;
    let pendingCy = startY;
    let cachedMinTop = startRect.top;
    let cachedMaxTop = startRect.top;
    let cachedScrollRect: DOMRect | null = null;
    let cachedMidpoints: number[] = [];

    const refreshChatDragGeo = () => {
      const groupSibs = getGroupSiblings(pinned);
      const firstTop = groupSibs[0]?.getBoundingClientRect().top ?? startRect.top;
      const lastBottom = groupSibs[groupSibs.length - 1]?.getBoundingClientRect().bottom ?? startRect.bottom;
      cachedMinTop = firstTop;
      cachedMaxTop = Math.max(firstTop, lastBottom - startRect.height);
      cachedScrollRect = scrollEl ? scrollEl.getBoundingClientRect() : null;
      cachedMidpoints = groupSibs
        .filter((s) => s !== rowEl)
        .map((s) => {
          const r = s.getBoundingClientRect();
          return r.top + r.height / 2;
        });
    };

    const sessionAc = new AbortController();
    const sOpt = { signal: sessionAc.signal };

    const positionFloating = (cx: number, cy: number) => {
      if (!floating) return;
      const rawTop = cy - grabOffsetY;
      let clampedTop = rawTop;
      if (rawTop < cachedMinTop) clampedTop = cachedMinTop - dragRubberband(cachedMinTop - rawTop, 28, 0.35);
      else if (rawTop > cachedMaxTop) clampedTop = cachedMaxTop + dragRubberband(rawTop - cachedMaxTop, 28, 0.35);
      const dx = dragRubberband(cx - startX, 14, 0.25);
      const dy = clampedTop - startRect.top;
      floating.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    };

    const evaluateSlot = (cy: number) => {
      if (!lifted || finished) return;
      const siblings = getGroupSiblings(pinned);
      const others = siblings.filter((s) => s !== rowEl);
      if (others.length === 0) return;
      const dragCenterY = cy - grabOffsetY + startRect.height / 2;
      let targetIdx = others.length;
      for (let i = 0; i < others.length; i++) {
        if (dragCenterY < (cachedMidpoints[i] ?? Infinity)) {
          targetIdx = i;
          break;
        }
      }
      if (targetIdx === lastSlotIdx) return;
      lastSlotIdx = targetIdx;
      triggerIosHaptic("selection");
      flipSiblings(siblings, rowEl, () => {
        const beforeNode = others[targetIdx] ?? null;
        if (beforeNode) {
          listEl.insertBefore(rowEl, beforeNode);
        } else {
          const lastSibling = others[others.length - 1];
          listEl.insertBefore(rowEl, lastSibling.nextSibling);
        }
      });
      refreshChatDragGeo();
    };

    const autoScrollLoop = () => {
      if (finished || !lifted) return;
      if (scrollEl && cachedScrollRect) {
        const sr = cachedScrollRect;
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
            refreshChatDragGeo();
            evaluateSlot(lastClientY);
          }
        }
      }
      autoScrollRaf = requestAnimationFrame(autoScrollLoop);
    };

    const engageLift = () => {
      if (lifted || finished) return;
      if (liftTimer !== null) {
        window.clearTimeout(liftTimer);
        liftTimer = null;
      }
      closeOpenChatSwipeRow?.();
      lifted = true;
      acquireIosAnimReason("chat-drag");
      origChildren = [...listEl.childNodes];
      origVisibleIds = getAllEntries().map((el) => el.dataset.chatEntryId || "").filter(Boolean);
      const siblings = getGroupSiblings(pinned);
      lastSlotIdx = siblings.indexOf(rowEl);
      startRect = rowEl.getBoundingClientRect();
      grabOffsetY = startY - startRect.top;
      refreshChatDragGeo();

      const fgSource = rowEl.querySelector<HTMLElement>(":scope > .im-entry-foreground") ?? rowEl;
      floating = fgSource.cloneNode(true) as HTMLElement;
      floating.inert = true;
      floating.classList.add("ios-drag-floating", "ios-chat-drag-floating");
      floating.style.width = `${startRect.width}px`;
      floating.style.height = `${startRect.height}px`;
      floating.style.left = `${startRect.left}px`;
      floating.style.top = `${startRect.top}px`;
      floating.style.transform = "translate3d(0px, 0px, 0)";
      document.body.appendChild(floating);

      rowEl.classList.add("is-placeholder");
      listEl.classList.add("is-drag-active");
      triggerIosHaptic("light");

      liftRaf = requestAnimationFrame(() => {
        if (!floating || finished) return;
        floating.classList.add("is-lifted");
        positionFloating(lastClientX, lastClientY);
      });
      autoScrollRaf = requestAnimationFrame(autoScrollLoop);
    };

    const cleanupDom = (commit: boolean) => {
      if (settleTimer !== null) {
        window.clearTimeout(settleTimer);
        settleTimer = null;
      }
      if (liftTimer !== null) {
        window.clearTimeout(liftTimer);
        liftTimer = null;
      }
      cancelAnimationFrame(liftRaf);
      cancelAnimationFrame(autoScrollRaf);
      if (moveRaf) {
        cancelAnimationFrame(moveRaf);
        moveRaf = 0;
      }
      floating?.remove();
      floating = null;
      rowEl.classList.remove("is-placeholder");
      listEl.classList.remove("is-drag-active");
      releaseIosAnimReason("chat-drag");
      if (commit) {
        const nextVisibleIds = getAllEntries()
          .map((el) => el.dataset.chatEntryId || "")
          .filter(Boolean);
        if (
          nextVisibleIds.length === origVisibleIds.length &&
          nextVisibleIds.some((id, idx) => id !== origVisibleIds[idx])
        ) {
          onCommit(origVisibleIds, nextVisibleIds);
        }
      }
      flushDeferredIosRender();
    };

    const finishSession = (cancelled: boolean) => {
      if (finished) return;
      finished = true;
      sessionAc.abort();
      if (liftTimer !== null) {
        window.clearTimeout(liftTimer);
        liftTimer = null;
      }
      cancelAnimationFrame(liftRaf);
      cancelAnimationFrame(autoScrollRaf);
      if (moveRaf) {
        cancelAnimationFrame(moveRaf);
        moveRaf = 0;
      }

      if (!lifted || !floating) {
        activeSessionAbort = null;
        cleanupDom(false);
        return;
      }

      onSuppressClick?.(320);

      if (cancelled) {
        // Restore original DOM order with live FLIP on neighbors returning to original slots
        const curSibs = getGroupSiblings(pinned);
        flipSiblings(curSibs, rowEl, () => {
          listEl.replaceChildren(...origChildren);
        });
      } else {
        triggerIosHaptic("light");
      }

      const targetRect = rowEl.getBoundingClientRect();
      const finalDx = targetRect.left - startRect.left;
      const finalDy = targetRect.top - startRect.top;

      if (isIosReduceMotion()) {
        activeSessionAbort = null;
        cleanupDom(!cancelled);
        return;
      }

      const fl = floating;
      let settled = false;
      const finalize = () => {
        if (settled) return;
        settled = true;
        activeSessionAbort = null;
        cleanupDom(!cancelled);
      };
      activeSessionAbort = finalize;
      settleTimer = window.setTimeout(finalize, 280);

      fl.classList.remove("is-lifted");
      fl.classList.add("is-settling");
      requestAnimationFrame(() => {
        if (settled) return;
        fl.style.transform = `translate3d(${finalDx.toFixed(1)}px, ${finalDy.toFixed(1)}px, 0)`;
      });
      fl.addEventListener("transitionend", (te) => {
        if (te.propertyName === "transform" || te.propertyName === "scale") finalize();
      });
    };

    const handleMove = (cx: number, cy: number, ev: Event) => {
      if (finished) return;
      lastClientX = cx;
      lastClientY = cy;
      pendingCx = cx;
      pendingCy = cy;
      if (!lifted) {
        if (Math.hypot(cx - startX, cy - startY) >= 4) {
          engageLift();
        } else {
          return;
        }
      }
      if (ev.cancelable) ev.preventDefault();
      if (!moveRaf) {
        moveRaf = requestAnimationFrame(() => {
          moveRaf = 0;
          if (finished || !lifted) return;
          positionFloating(pendingCx, pendingCy);
          evaluateSlot(pendingCy);
        });
      }
    };

    liftTimer = window.setTimeout(engageLift, 110);

    const onBlur = () => finishSession(true);
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") finishSession(true);
    };
    window.addEventListener("blur", onBlur, sOpt);
    window.addEventListener("pagehide", onBlur, sOpt);
    window.addEventListener("keydown", onKeyDown, sOpt);

    if (isTouch) {
      window.addEventListener("touchstart", (ev) => {
        if (ev.touches.length > 1) finishSession(true);
      }, { ...sOpt, passive: true, capture: true });
      window.addEventListener("touchmove", (ev) => {
        const t = Array.from(ev.touches).find((x) => x.identifier === contactId);
        if (!t) return;
        handleMove(t.clientX, t.clientY, ev);
      }, { ...sOpt, passive: false, capture: true });
      window.addEventListener("touchend", (ev) => {
        if (Array.from(ev.changedTouches).some((x) => x.identifier === contactId)) {
          finishSession(false);
        }
      }, { ...sOpt, capture: true });
      window.addEventListener("touchcancel", () => finishSession(true), { ...sOpt, capture: true });
    } else {
      window.addEventListener("pointermove", (ev) => {
        if (ev.pointerId !== contactId) return;
        handleMove(ev.clientX, ev.clientY, ev);
      }, { ...sOpt, passive: false, capture: true });
      window.addEventListener("pointerup", (ev) => {
        if (ev.pointerId === contactId) finishSession(false);
      }, { ...sOpt, capture: true });
      window.addEventListener("pointercancel", (ev) => {
        if (ev.pointerId === contactId) finishSession(true);
      }, { ...sOpt, capture: true });
    }

    activeSessionAbort = () => {
      if (!finished) {
        finished = true;
        sessionAc.abort();
        if (lifted && origChildren.length > 0) listEl.replaceChildren(...origChildren);
      }
      cleanupDom(false);
    };
  };

  listEl.querySelectorAll<HTMLElement>(".mob-drag-handle[data-mob-chat-drag-id]").forEach((handle) => {
    handle.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
    }, { signal: ac.signal });
    handle.addEventListener("touchstart", (ev) => {
      if (ev.touches.length !== 1) return;
      ev.stopPropagation();
      const t = ev.touches[0];
      startSession(handle, true, t.identifier, t.clientX, t.clientY);
    }, { signal: ac.signal, passive: true });
    handle.addEventListener("pointerdown", (ev) => {
      if (ev.pointerType === "touch" || !ev.isPrimary || ev.button !== 0) return;
      ev.preventDefault();
      ev.stopPropagation();
      startSession(handle, false, ev.pointerId, ev.clientX, ev.clientY);
    }, { signal: ac.signal });
  });

  activeChatDragCleanup = () => {
    activeSessionAbort?.();
    activeSessionAbort = null;
    ac.abort();
  };
}

export function bindIosScrollBehaviors(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>(".mobile-im-scroll, .ios-scroll, .group-messages").forEach((sc) => {
    if (sc.dataset.iosScrollBound === "1") return;
    sc.dataset.iosScrollBound = "1";
    const nav = sc.parentElement?.querySelector<HTMLElement>("[data-ios-scroll-nav]");
    const updateNav =
      nav && !nav.classList.contains("inline-fixed")
        ? () => nav.classList.toggle("scrolled", sc.scrollTop > 22)
        : null;
    updateNav?.();
    sc.addEventListener(
      "scroll",
      () => {
        markIosScrollActive(140);
        updateNav?.();
      },
      { passive: true }
    );
  });
  root.querySelectorAll<HTMLElement>("[data-ios-dismiss-kb]").forEach((sc) => {
    if (sc.dataset.iosDismissKbBound === "1") return;
    sc.dataset.iosDismissKbBound = "1";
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
  dismissOnBackdrop?: boolean;
}): string {
  const esc = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const dismissAttr = opts.dismissOnBackdrop === true ? ` data-ios-as-dismissable="1"` : "";
  return `
    <div class="ios-as-backdrop" data-ios-as-backdrop="1"${dismissAttr}>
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
