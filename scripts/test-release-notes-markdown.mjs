#!/usr/bin/env node
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const esbuild = require("esbuild");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const built = await esbuild.build({
  entryPoints: [path.join(rootDir, "src/features/update/releaseNotesMarkdown.ts")],
  bundle: true,
  format: "esm",
  write: false,
  platform: "neutral",
});

const code = built.outputFiles[0].text;
globalThis.document ??= { documentElement: { lang: "" }, title: "" };
const mod = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);
const { renderReleaseNotesMarkdown } = mod;

// 1. Headings, emphasis, strikethrough, inline code, horizontal rule
const md1 = [
  "# v0.9.19 Release",
  "## Highlights",
  "Fixed **bold**, *italic*, ~~old~~, and `get_app_version`.",
  "---",
].join("\n");
const html1 = renderReleaseNotesMarkdown(md1);
assert.match(html1, /<h1[^>]*>v0\.9\.19 Release<\/h1>/);
assert.match(html1, /<h2[^>]*>Highlights<\/h2>/);
assert.match(html1, /<strong>bold<\/strong>/);
assert.match(html1, /<em>italic<\/em>/);
assert.match(html1, /<del>old<\/del>/);
assert.match(html1, /<code class="release-notes-inline-code">get_app_version<\/code>/);
assert.match(html1, /<hr class="release-notes-hr" \/>/);

// 2. Unordered, ordered, nested lists, and task checkboxes
const md2 = [
  "- [x] Done item",
  "- [ ] Pending item",
  "  - Nested child",
  "1. First step",
  "2. Second step",
].join("\n");
const html2 = renderReleaseNotesMarkdown(md2);
assert.match(html2, /☑/);
assert.match(html2, /☐/);
assert.match(html2, /<ul[^>]*>.*<ul[^>]*>.*Nested child.*<\/ul>.*<\/ul>/s);
assert.match(html2, /<ol[^>]*>.*First step.*Second step.*<\/ol>/s);

// 3. Blockquotes & fenced code blocks
const md3 = [
  "> Important note",
  "```ts",
  "const x = '<script>alert(1)</script>';",
  "```",
].join("\n");
const html3 = renderReleaseNotesMarkdown(md3);
assert.match(html3, /<blockquote[^>]*>.*Important note.*<\/blockquote>/s);
assert.match(
  html3,
  /<pre[^>]*><span class="release-notes-code-lang">ts<\/span><code>const x = &#39;&lt;script&gt;alert\(1\)&lt;\/script&gt;&#39;;<\/code><\/pre>/
);
assert.doesNotMatch(html3, /<script>/i);

// 4. Safe links vs unsafe javascript: scheme & raw HTML escaping
const md4 = [
  "See [Repo](https://github.com/sabercomo/multi-agent-account-manager)",
  "Bad [Click](javascript:alert(1))",
  "Auto https://example.com/a(b).",
  "<img src=x onerror=alert(1)>",
].join("\n\n");
const html4 = renderReleaseNotesMarkdown(md4);
assert.match(
  html4,
  /<a href="https:\/\/github\.com\/sabercomo\/multi-agent-account-manager" target="_blank" rel="noopener noreferrer">Repo<\/a>/
);
assert.doesNotMatch(html4, /javascript:/i);
assert.match(html4, /Bad Click/);
assert.match(html4, /<a href="https:\/\/example\.com\/a\(b\)"[^>]*>https:\/\/example\.com\/a\(b\)<\/a>\./);
assert.doesNotMatch(html4, /<img/i);
assert.match(html4, /&lt;img src=x onerror=alert\(1\)&gt;/);

console.log("PASS: releaseNotesMarkdown unit tests (4 suites)");
