import { escapeHtml } from "../../i18n";

function applyEmphasis(escaped: string): string {
  return escaped
    .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
    .replace(/__([^_\n]+)__/g, "<strong>$1</strong>")
    .replace(/~~([^~\n]+)~~/g, "<del>$1</del>")
    .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>")
    .replace(/(^|[^_\w])_([^_\n]+)_(?!\w)/g, "$1<em>$2</em>");
}

function renderInline(raw: string): string {
  const tokens: string[] = [];
  const stash = (html: string): string => {
    tokens.push(html);
    return `\u0000${tokens.length - 1}\u0000`;
  };
  let s = raw.replace(/\u0000/g, "");
  s = s.replace(/`+([^`\n]*?)`+/g, (_m, code: string) =>
    stash(`<code class="release-notes-inline-code">${escapeHtml(code.trim())}</code>`)
  );
  s = s.replace(/\[([^\]\n]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g, (_m, label: string, url: string) => {
    if (!/^https?:\/\//i.test(url)) return label;
    return stash(
      `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${applyEmphasis(escapeHtml(label))}</a>`
    );
  });
  s = s.replace(/https?:\/\/[^\s<>"'\u0000]+/g, (match) => {
    let url = match;
    let tail = "";
    const punct = /[.,;:!?。，；：！？】）》」』]+$/.exec(url);
    if (punct) {
      url = url.slice(0, -punct[0].length);
      tail = punct[0];
    }
    while (url.endsWith(")")) {
      const opens = (url.match(/\(/g) ?? []).length;
      const closes = (url.match(/\)/g) ?? []).length;
      if (closes > opens) {
        url = url.slice(0, -1);
        tail = ")" + tail;
      } else {
        break;
      }
    }
    if (!/^https?:\/\/\S+$/i.test(url)) return match;
    return (
      stash(
        `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a>`
      ) + tail
    );
  });
  s = escapeHtml(s);
  s = applyEmphasis(s);
  s = s.replace(/\u0000(\d+)\u0000/g, (_m, idx: string) => tokens[Number(idx)] ?? "");
  return s;
}

interface ListLine {
  indent: number;
  ordered: boolean;
  text: string;
}

function matchListLine(line: string): ListLine | null {
  const m = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/.exec(line);
  if (!m) return null;
  return {
    indent: m[1].replace(/\t/g, "    ").length,
    ordered: /\d/.test(m[2]),
    text: m[3],
  };
}

function renderList(
  lines: string[],
  start: number,
  baseIndent: number,
  ordered: boolean
): { html: string; next: number } {
  const items: string[] = [];
  let i = start;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      let j = i + 1;
      while (j < lines.length && !lines[j].trim()) j++;
      if (j < lines.length) {
        const next = matchListLine(lines[j]);
        if (next && next.indent >= baseIndent) {
          i = j;
          continue;
        }
      }
      break;
    }
    const match = matchListLine(line);
    if (!match) {
      if (items.length > 0 && /^\s+/.test(line)) {
        items[items.length - 1] += " " + renderInline(line.trim());
      }
      break;
    }
    if (match.indent < baseIndent) break;
    if (match.indent > baseIndent) {
      if (items.length === 0) break;
      const nested = renderList(lines, i, match.indent, match.ordered);
      items[items.length - 1] += nested.html;
      i = nested.next;
      continue;
    }
    if (match.ordered !== ordered) break;
    let text = match.text;
    let prefix = "";
    const task = /^\[([ xX])\]\s+(.*)$/.exec(text);
    if (task) {
      prefix = `<span class="release-notes-task">${task[1].toLowerCase() === "x" ? "☑" : "☐"}</span> `;
      text = task[2];
    }
    items.push(prefix + renderInline(text));
    i++;
  }
  const tag = ordered ? "ol" : "ul";
  return {
    html: `<${tag} class="release-notes-list">${items.map((it) => `<li>${it}</li>`).join("")}</${tag}>`,
    next: i,
  };
}

function isBlockStarter(line: string): boolean {
  return (
    /^\s*(`{3,}|~{3,})/.test(line) ||
    /^\s{0,3}#{1,6}\s+/.test(line) ||
    /^\s{0,3}>\s?/.test(line) ||
    /^\s{0,3}(?:[-*_])(?:\s*[-*_]){2,}\s*$/.test(line) ||
    matchListLine(line) !== null
  );
}

function renderBlocks(source: string): string {
  const lines = source.split("\n");
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const fence = /^\s*(`{3,}|~{3,})\s*([^\s`~]*)\s*$/.exec(line);
    if (fence) {
      const marker = fence[1][0];
      const len = fence[1].length;
      const lang = fence[2].trim();
      const code: string[] = [];
      i++;
      while (i < lines.length) {
        const close = /^\s*(`{3,}|~{3,})\s*$/.exec(lines[i]);
        if (close && close[1][0] === marker && close[1].length >= len) {
          i++;
          break;
        }
        code.push(lines[i]);
        i++;
      }
      const langHtml = lang
        ? `<span class="release-notes-code-lang">${escapeHtml(lang)}</span>`
        : "";
      out.push(
        `<pre class="release-notes-pre">${langHtml}<code>${escapeHtml(code.join("\n"))}</code></pre>`
      );
      continue;
    }
    const heading = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      out.push(
        `<h${level} class="release-notes-h release-notes-h${level}">${renderInline(heading[2])}</h${level}>`
      );
      i++;
      continue;
    }
    if (/^\s{0,3}(?:[-*_])(?:\s*[-*_]){2,}\s*$/.test(line)) {
      out.push('<hr class="release-notes-hr" />');
      i++;
      continue;
    }
    if (/^\s{0,3}>\s?/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^\s{0,3}>\s?/.test(lines[i])) {
        quote.push(lines[i].replace(/^\s{0,3}>\s?/, ""));
        i++;
      }
      out.push(`<blockquote class="release-notes-quote">${renderBlocks(quote.join("\n"))}</blockquote>`);
      continue;
    }
    const list = matchListLine(line);
    if (list && list.indent <= 3) {
      const rendered = renderList(lines, i, list.indent, list.ordered);
      out.push(rendered.html);
      i = rendered.next;
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !isBlockStarter(lines[i])) {
      para.push(lines[i].trim());
      i++;
    }
    if (para.length === 0) {
      para.push(lines[i].trim());
      i++;
    }
    out.push(`<p class="release-notes-p">${para.map((l) => renderInline(l)).join("<br>")}</p>`);
  }
  return out.join("");
}

/**
 * Renders release notes as sanitized rich HTML. Every text segment is HTML
 * escaped before block/inline tags are emitted, and links are restricted to
 * http/https URLs, matching the app CSP (no unsafe inline HTML).
 */
export function renderReleaseNotesMarkdown(raw: string): string {
  const normalized = (raw || "").replace(/\r\n?/g, "\n").replace(/\u0000/g, "");
  if (!normalized.trim()) return "";
  return renderBlocks(normalized);
}
