import type { ReactNode } from "react";

/** Minimal, safe markdown renderer (no HTML passthrough). Supports paragraphs, h1-h6, lists, blockquotes, hr, code, bold, italic, links. */

function safeHref(href: string) {
  return /^(https?:|mailto:|tel:|\/|#)/i.test(href) ? href : "#";
}

export function renderInline(text: string, keyPrefix = "i"): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*|__[^_]+__)|(\*[^*\s][^*]*\*|_[^_\s][^_]*_)|(\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let n = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    const key = `${keyPrefix}-${n++}`;
    if (m[1]) out.push(<code key={key}>{t.slice(1, -1)}</code>);
    else if (m[2]) out.push(<strong key={key}>{renderInline(t.slice(2, -2), key)}</strong>);
    else if (m[3]) out.push(<em key={key}>{renderInline(t.slice(1, -1), key)}</em>);
    else {
      const lm = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(t)!;
      const external = /^https?:/i.test(lm[2]);
      out.push(
        <a key={key} href={safeHref(lm[2])} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {renderInline(lm[1], key)}
        </a>
      );
    }
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function renderMarkdown(src: string): ReactNode[] {
  const lines = src.replace(/\r\n?/g, "\n").split("\n");
  const nodes: ReactNode[] = [];
  let i = 0;
  let k = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const key = `b${k++}`;
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      const Tag = `h${h[1].length}` as "h1";
      nodes.push(<Tag key={key}>{renderInline(h[2], key)}</Tag>);
      i++; continue;
    }
    if (/^(-{3,}|\*{3,})\s*$/.test(line)) { nodes.push(<hr key={key} />); i++; continue; }
    if (/^```/.test(line)) {
      const buf: string[] = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      nodes.push(<pre key={key}><code>{buf.join("\n")}</code></pre>);
      continue;
    }
    if (/^>\s?/.test(line)) {
      const buf: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ""));
      nodes.push(<blockquote key={key}>{renderInline(buf.join(" "), key)}</blockquote>);
      continue;
    }
    const li = /^(\s*)([-*+]|\d+[.)])\s+/.exec(line);
    if (li) {
      const ordered = /\d/.test(li[2]);
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*+]|\d+[.)])\s+/.test(lines[i])) {
        items.push(lines[i++].replace(/^\s*([-*+]|\d+[.)])\s+/, ""));
      }
      const List = ordered ? "ol" : "ul";
      nodes.push(<List key={key}>{items.map((t, j) => <li key={j}>{renderInline(t, `${key}-${j}`)}</li>)}</List>);
      continue;
    }
    const buf: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|>|```|\s*([-*+]|\d+[.)])\s+)/.test(lines[i])) buf.push(lines[i++]);
    nodes.push(<p key={key}>{renderInline(buf.join(" "), key)}</p>);
  }
  return nodes;
}
