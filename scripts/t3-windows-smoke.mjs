// Real-app smoke test for the Windows T3 desktop build.
// Connects to the WebView2 DevTools endpoint exposed via
// WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9222 and
// drives the actual rendered UI (no mocked IPC, no fake data).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function resolveExpectedVersion() {
  const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(repoRoot, rel), "utf8"));
  const pkg = readJson("package.json");
  if (typeof pkg?.version === "string" && pkg.version.trim()) return pkg.version.trim();
  const tauri = readJson("src-tauri/tauri.conf.json");
  if (typeof tauri?.version === "string" && tauri.version.trim()) return tauri.version.trim();
  throw new Error("Unable to resolve app version from package.json or src-tauri/tauri.conf.json");
}

const expectedVersion = resolveExpectedVersion();
const containsVersion = (text) => String(text || "").includes(expectedVersion);

const outDir = path.resolve(process.argv[2] || "smoke-output");
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function log(...args) {
  console.log(`[smoke ${new Date().toISOString()}]`, ...args);
}

async function findTarget(timeoutMs = 90000) {
  const deadline = Date.now() + timeoutMs;
  let lastErr = "";
  while (Date.now() < deadline) {
    try {
      const res = await fetch("http://127.0.0.1:9222/json/list");
      if (res.ok) {
        const list = await res.json();
        const pages = list.filter(
          (t) => t.type === "page" && t.webSocketDebuggerUrl && !/devtools/i.test(t.url || "")
        );
        const target =
          pages.find((t) => /tauri\.localhost|index\.html|localhost:1420/i.test(t.url || "")) ||
          pages[0];
        if (target) return target;
      }
      lastErr = "no page target yet";
    } catch (err) {
      lastErr = String(err);
    }
    await sleep(1000);
  }
  throw new Error(`WebView2 CDP target not found: ${lastErr}`);
}

class Cdp {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
  }

  connect() {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(this.wsUrl);
      this.ws = ws;
      const timer = setTimeout(() => reject(new Error("CDP websocket connect timeout")), 15000);
      ws.addEventListener("open", () => {
        clearTimeout(timer);
        resolve();
      });
      ws.addEventListener("error", (ev) => {
        clearTimeout(timer);
        reject(new Error(`CDP websocket error: ${ev.message || ev.type || "unknown"}`));
      });
      ws.addEventListener("message", (ev) => {
        let msg;
        try {
          msg = JSON.parse(String(ev.data));
        } catch {
          return;
        }
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve: res, reject: rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(`${msg.error.message || JSON.stringify(msg.error)}`));
          else res(msg.result);
        } else if (msg.method) {
          this.events.push(msg);
        }
      });
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP timeout: ${method}`));
      }, 30000);
      this.pending.set(id, {
        resolve: (v) => {
          clearTimeout(timer);
          resolve(v);
        },
        reject: (e) => {
          clearTimeout(timer);
          reject(e);
        },
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
      userGesture: true,
    });
    if (res.exceptionDetails) {
      throw new Error(
        `evaluate failed: ${res.exceptionDetails.text || ""} ${
          res.exceptionDetails.exception?.description || ""
        }`
      );
    }
    return res.result?.value;
  }

  close() {
    try {
      this.ws?.close();
    } catch {}
  }
}

const checks = [];
function record(name, ok, detail = "") {
  checks.push({ name, ok: Boolean(ok), detail });
  log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` :: ${detail}` : ""}`);
  if (!ok) throw new Error(`check failed: ${name} ${detail}`);
}

async function clickVisible(cdp, selector) {
  const result = await cdp.eval(`(() => {
    const list = Array.from(document.querySelectorAll(${JSON.stringify(selector)}));
    const el = list.find((e) => e.offsetParent !== null && !e.disabled) || list[0];
    if (!el) return "missing";
    el.click();
    return "ok";
  })()`);
  if (result !== "ok") throw new Error(`click failed (${selector}): ${result}`);
}

async function waitFor(cdp, expression, timeoutMs = 15000, label = expression) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const val = await cdp.eval(expression);
      if (val) return val;
    } catch {}
    await sleep(250);
  }
  throw new Error(`waitFor timeout: ${label}`);
}

async function screenshot(cdp, name) {
  const res = await cdp.send("Page.captureScreenshot", { format: "png" });
  const file = path.join(outDir, name);
  fs.writeFileSync(file, Buffer.from(res.data, "base64"));
  log(`screenshot ${file}`);
  return file;
}

async function main() {
  const target = await findTarget();
  log("CDP target:", target.url);
  log("expected app version:", expectedVersion);
  const cdp = new Cdp(target.webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send("Runtime.enable");
  await cdp.send("Page.enable");

  try {
    await waitFor(
      cdp,
      `Boolean(document.querySelector(".desktop-shell") && window.__maamAppMounted)`,
      60000,
      "app mounted"
    );
    const shellInfo = await cdp.eval(`(() => ({
      platform: document.documentElement.dataset.platform,
      title: document.title,
      versionAttr: window.__TAURI_INTERNALS__ ? "tauri" : "web"
    }))()`);
    log("shell:", JSON.stringify(shellInfo));
    record("app-mounted", shellInfo.versionAttr === "tauri", `platform=${shellInfo.platform}`);

    // Contacts tab + default ordering
    await waitFor(
      cdp,
      `Boolean(document.querySelector('.lg-topbar-chip[data-desktop-tab="contacts"]'))`,
      15000,
      "contacts tab"
    );
    await clickVisible(cdp, '.lg-topbar-chip[data-desktop-tab="contacts"]');
    await sleep(500);
    const order = await cdp.eval(`(() => {
      const rail = Array.from(document.querySelectorAll(".wx-left-rail .wx-rail-nav [data-sort-key]")).map((el) => ({
        key: el.dataset.sortKey,
        unsupported: el.classList.contains("is-unsupported") || el.disabled,
      }));
      const sections = Array.from(document.querySelectorAll(".wx-contacts-scroll-body .wx-contact-section[data-sort-key]")).map((el) => ({
        key: el.dataset.sortKey,
        unsupported: el.classList.contains("is-unsupported"),
      }));
      return { rail, sections };
    })()`);
    log("order:", JSON.stringify(order));
    const railKeys = order.rail.map((x) => x.key);
    record(
      "contacts-default-order",
      railKeys[0] === "group" &&
        railKeys[1] === "muse" &&
        railKeys[2] === "dot" &&
        railKeys[3] === "cue",
      `rail=${railKeys.join(",")}`
    );
    const unsupportedTrailing = (items) => {
      const firstUnsupported = items.findIndex((x) => x.unsupported);
      if (firstUnsupported < 0) return true;
      return items.slice(firstUnsupported).every((x) => x.unsupported);
    };
    record("contacts-unsupported-trailing-rail", unsupportedTrailing(order.rail));
    record("contacts-unsupported-trailing-list", unsupportedTrailing(order.sections));
    await screenshot(cdp, "01-contacts-light.png");

    // Two-step add account dialog (no submission)
    await clickVisible(cdp, "#desktop-quick-plus-btn");
    await waitFor(cdp, `Boolean(document.querySelector(".add-sheet"))`, 5000, "add step 1");
    const step1 = await cdp.eval(`(() => ({
      options: Array.from(document.querySelectorAll(".add-sheet [data-choose-platform]")).map((e) => e.dataset.choosePlatform),
      hasCustom: Boolean(document.querySelector('.add-sheet [data-desktop-quick-action="custom-provider"]')),
    }))()`);
    record("add-account-step1", step1.options.length >= 2, `platforms=${step1.options.join(",")}`);
    await screenshot(cdp, "02-add-account-step1.png");
    await clickVisible(cdp, ".add-sheet [data-choose-platform]");
    await waitFor(cdp, `Boolean(document.querySelector("#modal-alias-input"))`, 5000, "add step 2");
    const step2 = await cdp.eval(`(() => ({
      alias: Boolean(document.querySelector("#modal-alias-input")),
      group: Boolean(document.querySelector("#modal-group-input")),
      options: document.querySelector(".add-options") ? document.querySelector(".add-options").open : null,
      changePlatform: Boolean(document.querySelector("#change-platform")),
    }))()`);
    record(
      "add-account-step2",
      step2.alias && step2.group && step2.changePlatform && step2.options === false,
      JSON.stringify(step2)
    );
    await screenshot(cdp, "03-add-account-step2.png");
    await clickVisible(cdp, "#modal-cancel-btn");
    await waitFor(cdp, `!document.querySelector(".add-sheet")`, 5000, "add closed");

    // Settings + real version display
    await clickVisible(cdp, "#settings-btn");
    await waitFor(cdp, `Boolean(document.querySelector(".orca-set-shell"))`, 8000, "settings shell");
    const versionNote = await cdp.eval(
      `document.querySelector(".settings-version-note")?.textContent?.trim() || ""`
    );
    record(`settings-version-${expectedVersion}`, containsVersion(versionNote), versionNote);
    await screenshot(cdp, "04-settings-general.png");

    await clickVisible(cdp, '[data-settings-tab="network"]');
    await waitFor(cdp, `Boolean(document.querySelector(".settings-about-section"))`, 5000, "about section");
    const aboutText = await cdp.eval(
      `document.querySelector(".settings-about-section")?.textContent?.trim() || ""`
    );
    record(
      "about-version-and-channel",
      containsVersion(aboutText) && /sabercomo\/multi-agent-account-manager/.test(aboutText),
      aboutText.slice(0, 160)
    );
    await screenshot(cdp, "05-settings-about.png");

    // Update modal (works offline/failure too; real version must show immediately)
    await clickVisible(cdp, "#settings-update-btn");
    await waitFor(cdp, `Boolean(document.querySelector(".update-version-row"))`, 8000, "update modal");
    const updateVersion = await cdp.eval(
      `document.querySelector(".update-version-row")?.textContent?.trim() || ""`
    );
    record(`update-modal-version-${expectedVersion}`, containsVersion(updateVersion), updateVersion);
    const updateRepo = await cdp.eval(
      `document.querySelector(".update-repo-sub")?.textContent?.trim() || ""`
    );
    record(
      "update-modal-update-channel",
      /sabercomo\/multi-agent-account-manager/.test(updateRepo) && /ldjx7\/multi-agent-account-manager/.test(updateRepo),
      updateRepo
    );
    // Give the real update check a short window; failure is acceptable and must still show version.
    await sleep(3500);
    const updateStateText = await cdp.eval(`(() => {
      const modal = document.querySelector(".update-version-row")?.closest(".modal-card");
      return {
        text: modal?.innerText || "",
        hasRecheck: Boolean(document.querySelector("#update-recheck-btn")),
        hasInstall: Boolean(document.querySelector("#update-install-btn")),
        checking: Boolean(document.querySelector("#update-recheck-btn")?.disabled),
      };
    })()`);
    log("update modal after check:", JSON.stringify(updateStateText).slice(0, 500));
    record(`update-modal-${expectedVersion}-after-check`, containsVersion(updateStateText.text));
    await screenshot(cdp, "06-update-modal.png");
    if (await cdp.eval(`Boolean(document.querySelector("#modal-cancel-btn"))`)) {
      await clickVisible(cdp, "#modal-cancel-btn");
    }
    await waitFor(cdp, `!document.querySelector(".update-version-row")`, 5000, "update modal closed");
    if (await cdp.eval(`Boolean(document.querySelector(".orca-set-shell"))`)) {
      await clickVisible(cdp, "#settings-close-x-btn");
    }
    await sleep(400);

    // Light / dark theme on real shell
    const themeButtons = await cdp.eval(
      `Array.from(document.querySelectorAll('[data-appearance-theme]')).map((e) => e.dataset.appearanceTheme)`
    );
    record("theme-controls-present", themeButtons.includes("dark") && themeButtons.includes("light"), themeButtons.join(","));
    await clickVisible(cdp, '[data-appearance-theme="dark"]');
    await sleep(400);
    const darkTheme = await cdp.eval(`document.documentElement.dataset.theme`);
    record("dark-theme-applied", darkTheme === "dark", String(darkTheme));
    await screenshot(cdp, "07-contacts-dark.png");
    await clickVisible(cdp, '[data-appearance-theme="light"]');
    await sleep(400);
    const lightTheme = await cdp.eval(`document.documentElement.dataset.theme`);
    record("light-theme-applied", lightTheme === "light", String(lightTheme));
    await screenshot(cdp, "08-contacts-light-final.png");

    const errors = cdp.events
      .filter((e) => e.method === "Runtime.exceptionThrown")
      .map((e) => e.params?.exceptionDetails?.text || "exception");
    const report = {
      target: target.url,
      shellInfo,
      order,
      step1,
      step2,
      versionNote,
      aboutText,
      updateVersion,
      updateRepo,
      updateStateText,
      themeButtons,
      darkTheme,
      lightTheme,
      checks,
      runtimeExceptions: errors,
      passed: checks.every((c) => c.ok),
      finishedAt: new Date().toISOString(),
    };
    fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2));
    fs.writeFileSync(
      path.join(outDir, "cdp-events.log"),
      cdp.events
        .filter((e) => e.method === "Runtime.exceptionThrown" || e.method === "Runtime.consoleAPICalled")
        .map((e) => JSON.stringify(e).slice(0, 800))
        .join("\n")
    );
    log(`DONE checks=${checks.length} passed=${report.passed} exceptions=${errors.length}`);
  } finally {
    cdp.close();
  }
}

main().catch((err) => {
  console.error(err?.stack || String(err));
  try {
    fs.writeFileSync(
      path.join(outDir, "report.json"),
      JSON.stringify({ passed: false, error: String(err?.stack || err), checks }, null, 2)
    );
  } catch {}
  process.exitCode = 1;
});
