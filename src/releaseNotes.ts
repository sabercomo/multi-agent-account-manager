// Safe markdown → HTML renderer for release notes (updater modal / about page).
// Escapes all raw HTML, only allows http/https links, and emits no scripts or inline handlers.

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isSafeHttpUrl(raw: string): boolean {
  const clean = raw.trim();
  if (!/^https?:\/\//i.test(clean)) return false;
  try {
    const parsed = new URL(clean);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function renderInline(raw: string): string {
  const codeTokens: string[] = [];
  const tokenPrefix = "\u0000RN";
  let text = raw.replace(/`([^`\n]+)`/g, (_m, code: string) => {
    codeTokens.push(`<code class="rn-code">${escapeHtml(code)}</code>`);
    return `${tokenPrefix}${codeTokens.length - 1}\u0000`;
  });

  const restoreTokens = (value: string) =>
    value.replace(/\u0000RN(\d+)\u0000/g, (_m, idx: string) => codeTokens[Number(idx)] ?? "");

  const emphasize = (input: string): string => {
    let out = escapeHtml(input);
    out = out.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/__([^_\n]+)__/g, "<strong>$1</strong>");
    out = out.replace(/~~([^~\n]+)~~/g, "<del>$1</del>");
    out = out.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");
    out = out.replace(/(^|[^_\w])_([^_\n]+)_(?![\w_])/g, "$1<em>$2</em>");
    return out;
  };

  const linkifyPlain = (segment: string): string => {
    const parts = segment.split(/(https?:\/\/[^\s<>"']+)/g);
    return parts
      .map((part) => {
        if (!/^https?:\/\//i.test(part)) return emphasize(part);
        let url = part;
        let tail = "";
        const punct = /([.,;:!?。，；：！？)\]】》、]+)$/.exec(url);
        if (punct) {
          url = url.slice(0, -punct[1].length);
          tail = punct[1];
        }
        if (!isSafeHttpUrl(url)) return emphasize(part);
        return `<a class="rn-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a>${emphasize(tail)}`;
      })
      .join("");
  };

  // Markdown links: [text](http/https url)
  const linkRe = /\[([^\]\n]+)\]\(([^)\s]+)\)/g;
  let out = "";
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = linkRe.exec(text)) !== null) {
    if (match.index > last) {
      out += linkifyPlain(text.slice(last, match.index));
    }
    const label = match[1];
    const url = match[2].trim();
    if (isSafeHttpUrl(url)) {
      out += `<a class="rn-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${emphasize(label)}</a>`;
    } else {
      out += emphasize(match[0]);
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) {
    out += linkifyPlain(text.slice(last));
  }
  return restoreTokens(out);
}

export function renderReleaseNotesHtml(markdown: string): string {
  const normalized = String(markdown ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/\t/g, "  ");
  const lines = normalized.split("\n");
  const out: string[] = [];
  let i = 0;

  const isFence = (line: string) => /^\s*```([a-zA-Z0-9_.+-]*)\s*$/.test(line);
  const isHr = (line: string) => /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line);
  const isHeading = (line: string) => /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/.test(line);
  const isQuote = (line: string) => /^\s{0,3}>\s?/.test(line);
  const isUl = (line: string) => /^\s{0,3}[-*+]\s+/.test(line);
  const isOl = (line: string) => /^\s{0,3}\d+[.)]\s+/.test(line);
  const isBlockStart = (line: string) =>
    isFence(line) || isHr(line) || isHeading(line) || isQuote(line) || isUl(line) || isOl(line);

  while (i < lines.length) {
    const line = lines[i] ?? "";

    if (!line.trim()) {
      i++;
      continue;
    }

    if (isFence(line)) {
      const langMatch = /^\s*```([a-zA-Z0-9_.+-]*)\s*$/.exec(line);
      const lang = (langMatch?.[1] ?? "").trim();
      i++;
      const codeLines: string[] = [];
      while (i < lines.length && !isFence(lines[i] ?? "")) {
        codeLines.push(lines[i] ?? "");
        i++;
      }
      if (i < lines.length) i++;
      const langAttr = lang ? ` data-lang="${escapeHtml(lang)}"` : "";
      out.push(`<pre class="rn-pre"${langAttr}><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
      continue;
    }

    if (isHr(line)) {
      out.push(`<hr class="rn-hr" />`);
      i++;
      continue;
    }

    const heading = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading) {
      const level = Math.min(6, heading[1].length);
      out.push(`<h${level} class="rn-h rn-h${level}">${renderInline(heading[2])}</h${level}>`);
      i++;
      continue;
    }

    if (isQuote(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length && isQuote(lines[i] ?? "")) {
        quoteLines.push((lines[i] ?? "").replace(/^\s{0,3}>\s?/, ""));
        i++;
      }
      out.push(`<blockquote class="rn-quote">${renderInline(quoteLines.join("\n")).replace(/\n/g, "<br />")}</blockquote>`);
      continue;
    }

    if (isUl(line)) {
      const items: string[] = [];
      while (i < lines.length && isUl(lines[i] ?? "")) {
        items.push((lines[i] ?? "").replace(/^\s{0,3}[-*+]\s+/, ""));
        i++;
      }
      out.push(`<ul class="rn-list">${items.map((item) => `<li>${renderInline(item)}</li>`).join("")}</ul>`);
      continue;
    }

    if (isOl(line)) {
      const items: string[] = [];
      while (i < lines.length && isOl(lines[i] ?? "")) {
        items.push((lines[i] ?? "").replace(/^\s{0,3}\d+[.)]\s+/, ""));
        i++;
      }
      out.push(`<ol class="rn-list">${items.map((item) => `<li>${renderInline(item)}</li>`).join("")}</ol>`);
      continue;
    }

    const paraLines: string[] = [];
    while (i < lines.length && (lines[i] ?? "").trim() && !isBlockStart(lines[i] ?? "")) {
      paraLines.push(lines[i] ?? "");
      i++;
    }
    if (paraLines.length === 0) {
      paraLines.push(line);
      i++;
    }
    out.push(`<p class="rn-p">${paraLines.map((p) => renderInline(p)).join("<br />")}</p>`);
  }

  return out.join("");
}
