// iOS native visual, gesture, and navigation helpers matching the confirmed
// Gemini final design draft. Zero mock data, zero IPC side effects.

export function isIosPlatform(platform: string | undefined): boolean {
  return platform === "ios";
}

export const IOS_FONT_PRESETS = [
  { id: "standard", labelKey: "标准", pct: 100, scale: 1 },
  { id: "large", labelKey: "大号", pct: 115, scale: 1.15 },
  { id: "xlarge", labelKey: "特大", pct: 130, scale: 1.3 },
  { id: "ax", labelKey: "辅助大字", pct: 148, scale: 1.48 },
] as const;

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
} as const;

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

export function detachIosGestures(): void {
  activeEdgeSwipeCleanup?.();
  activeEdgeSwipeCleanup = null;
  activeSheetDragCleanup?.();
  activeSheetDragCleanup = null;
}

export function attachIosEdgeSwipeBack(opts: {
  pageEl: HTMLElement | null;
  backdropEl?: HTMLElement | null;
  canSwipe?: () => boolean;
  onBeforePop?: () => boolean;
  onCommitPop: () => void;
}): void {
  activeEdgeSwipeCleanup?.();
  activeEdgeSwipeCleanup = null;
  const { pageEl, backdropEl, canSwipe = () => true, onBeforePop = () => true, onCommitPop } = opts;
  if (!pageEl) return;

  const EDGE_WIDTH = 30;
  const HYSTERESIS = 8;
  const tracker = new VelocityTracker();
  let pointerId: number | null = null;
  let startX = 0;
  let startY = 0;
  let baseOffset = 0;
  let currentX = 0;
  let active = false;
  let decided = false;
  let activeSpring: SpringHandle | null = null;

  const applyProgress = (x: number) => {
    const w = Math.max(1, pageEl.clientWidth || window.innerWidth);
    const clamped = Math.max(0, Math.min(w, x));
    currentX = clamped;
    const p = clamped / w;
    pageEl.style.transform = `translate3d(${clamped.toFixed(1)}px, 0, 0)`;
    pageEl.style.boxShadow = `-12px 0 32px rgba(0, 0, 0, ${(0.18 * (1 - p)).toFixed(3)})`;
    if (backdropEl) {
      backdropEl.style.backgroundColor = `rgba(0, 0, 0, ${(0.18 * (1 - p)).toFixed(3)})`;
    }
  };

  const resetStyles = () => {
    pageEl.style.transform = "";
    pageEl.style.boxShadow = "";
    if (backdropEl) backdropEl.style.backgroundColor = "";
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 || !canSwipe()) return;
    if ((e.target as HTMLElement | null)?.closest('input[type="range"], [data-no-edge-swipe]')) return;
    const rect = pageEl.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    if (activeSpring) {
      const live = activeSpring.cancel();
      activeSpring = null;
      baseOffset = live.value;
      active = true;
      decided = true;
    } else {
      if (localX > EDGE_WIDTH) return;
      baseOffset = 0;
      active = false;
      decided = false;
    }
    pointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    tracker.reset();
    tracker.add(e.clientX, e.clientY);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (pointerId === null || e.pointerId !== pointerId) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (!decided) {
      if (Math.hypot(dx, dy) < HYSTERESIS) return;
      if (dx > 0 && dx > Math.abs(dy) * 1.25) {
        decided = true;
        active = true;
        try { pageEl.setPointerCapture(e.pointerId); } catch {}
      } else {
        pointerId = null;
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
    pointerId = null;
    if (!active) return;
    active = false;
    try {
      if (pageEl.hasPointerCapture(e.pointerId)) pageEl.releasePointerCapture(e.pointerId);
    } catch {}
    const w = Math.max(1, pageEl.clientWidth || window.innerWidth);
    const { vx } = tracker.getVelocity();
    const projected = currentX + projectMomentum(vx, 0.991);
    const shouldPop = projected > w * 0.4 || vx > 520;
    if (shouldPop && onBeforePop()) {
      activeSpring = animateSpring({
        from: currentX,
        to: w,
        velocity: vx,
        dampingRatio: 1.0,
        response: 0.26,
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

  pageEl.addEventListener("pointerdown", onPointerDown);
  pageEl.addEventListener("pointermove", onPointerMove);
  pageEl.addEventListener("pointerup", finish);
  pageEl.addEventListener("pointercancel", finish);

  activeEdgeSwipeCleanup = () => {
    activeSpring?.cancel();
    pageEl.removeEventListener("pointerdown", onPointerDown);
    pageEl.removeEventListener("pointermove", onPointerMove);
    pageEl.removeEventListener("pointerup", finish);
    pageEl.removeEventListener("pointercancel", finish);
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
    headerSelector = ".ios-sheet-header, .ios-sheet-grabber-zone, .modal-title",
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

  const applyY = (y: number) => {
    const h = Math.max(1, sheetEl.clientHeight || 520);
    currentY = y;
    const visualY = y < 0 ? rubberBand(y, 260, 0.2) : y;
    sheetEl.style.transform = `translate3d(0, ${visualY.toFixed(1)}px, 0)`;
    if (backdropEl) {
      const p = Math.max(0, Math.min(1, y / h));
      backdropEl.style.opacity = String((1 - p * 0.85).toFixed(3));
    }
  };

  const springHome = (velocity = 0) => {
    activeSpring = animateSpring({
      from: currentY,
      to: 0,
      velocity,
      dampingRatio: 0.86,
      response: 0.32,
      onUpdate: (v) => applyY(v),
      onComplete: () => {
        activeSpring = null;
        sheetEl.style.transform = "";
        if (backdropEl) backdropEl.style.opacity = "";
      },
    });
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('input[type="range"], select, [data-no-sheet-drag]')) return;
    const scrollEl = sheetEl.matches(scrollSelector)
      ? sheetEl
      : sheetEl.querySelector<HTMLElement>(scrollSelector);
    startedInHeader = Boolean(target?.closest(headerSelector));
    if (!startedInHeader && scrollEl) {
      if (scrollEl.scrollTop > 2) return;
      if (target?.closest("input, textarea") && document.activeElement === target) return;
    }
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
          return;
        }
      }
      if (dragging) {
        try { sheetEl.setPointerCapture(e.pointerId); } catch {}
      }
    }
    if (!dragging) return;
    e.preventDefault();
    tracker.add(e.clientX, e.clientY);
    applyY(baseY + dy);
  };

  const finish = (e: PointerEvent) => {
    if (pointerId === null || e.pointerId !== pointerId) return;
    pointerId = null;
    if (!dragging) return;
    dragging = false;
    try {
      if (sheetEl.hasPointerCapture(e.pointerId)) sheetEl.releasePointerCapture(e.pointerId);
    } catch {}
    const h = Math.max(1, sheetEl.clientHeight || 520);
    const { vy } = tracker.getVelocity();
    const projected = currentY + projectMomentum(vy, 0.992);
    const wantsDismiss = currentY > 24 && (projected > h * 0.28 || vy > 600);
    if (wantsDismiss) {
      if (!onBeforeDismiss()) {
        springHome(-vy * 0.2);
        return;
      }
      activeSpring = animateSpring({
        from: currentY,
        to: h + 40,
        velocity: Math.max(vy, 300),
        dampingRatio: 1.0,
        response: 0.26,
        onUpdate: (v) => applyY(v),
        onComplete: () => {
          activeSpring = null;
          onDismissed();
        },
      });
    } else {
      springHome(vy);
    }
  };

  sheetEl.addEventListener("pointerdown", onPointerDown);
  sheetEl.addEventListener("pointermove", onPointerMove);
  sheetEl.addEventListener("pointerup", finish);
  sheetEl.addEventListener("pointercancel", finish);

  activeSheetDragCleanup = () => {
    activeSpring?.cancel();
    sheetEl.removeEventListener("pointerdown", onPointerDown);
    sheetEl.removeEventListener("pointermove", onPointerMove);
    sheetEl.removeEventListener("pointerup", finish);
    sheetEl.removeEventListener("pointercancel", finish);
  };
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
