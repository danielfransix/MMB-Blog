import { Fragment, type CSSProperties, type ReactNode } from "react";
import styles from "./table.module.css";

/** Raw Strapi component objects (sections.table, fields.table-column/row/cell). */
export type TableColumn = { id?: number; text: string; pinned?: boolean | null };
export type TableCell = { id?: number; text?: string | null };
export type TableRow = { id?: number; cells?: TableCell[] | null };
export type TableBlockData = {
  id?: number;
  __component?: string;
  caption?: string | null;
  showCaption?: boolean | null;
  columns?: TableColumn[] | null;
  rows?: TableRow[] | null;
};

/** Throws with the table, row, expected and actual cell counts when a row does not match the columns. */
export function assertTableShape(table: TableBlockData): void {
  const name = table.caption || "Untitled table";
  const expected = table.columns?.length ?? 0;
  (table.rows ?? []).forEach((row, index) => {
    const actual = row.cells?.length ?? 0;
    if (actual !== expected) {
      throw new Error(`Table "${name}", row ${index + 1}: expected ${expected} cells but found ${actual}. Each row needs exactly one cell per column.`);
    }
  });
}

const safeHref = (href: string) => (/^(https?:|mailto:|tel:|\/|#)/i.test(href) ? href : undefined);
const inline = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|__([^_]+)__|`([^`]+)`|\*([^*]+)\*|_([^_]+)_/g;

function renderInline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let n = 0;
  for (const m of text.matchAll(inline)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${n++}`;
    if (m[1] !== undefined) {
      const href = safeHref(m[2]);
      out.push(href ? <a key={k} href={href}>{renderInline(m[1], k)}</a> : m[1]);
    } else if (m[3] !== undefined || m[4] !== undefined) out.push(<strong key={k}>{m[3] ?? m[4]}</strong>);
    else if (m[5] !== undefined) out.push(<code key={k}>{m[5]}</code>);
    else out.push(<em key={k}>{m[6] ?? m[7]}</em>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Cell text is Strapi rich text (markdown). Only inline formatting, lists and line breaks are kept; size stays the table's. */
function RichCell({ text }: { text?: string | null }) {
  if (!text) return null;
  const blocks: ReactNode[] = [];
  let items: string[] = [];
  let ordered = false;
  const flush = () => {
    if (!items.length) return;
    const Tag = ordered ? "ol" : "ul";
    blocks.push(<Tag key={`l${blocks.length}`}>{items.map((item, i) => <li key={i}>{renderInline(item, `li${i}`)}</li>)}</Tag>);
    items = [];
  };
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.replace(/^#{1,6}\s+/, "");
    const list = /^\s*([-*+]|\d+[.)])\s+(.*)$/.exec(line);
    if (list) {
      const isOrdered = /\d/.test(list[1]);
      if (items.length && isOrdered !== ordered) flush();
      ordered = isOrdered;
      items.push(list[2]);
      return;
    }
    flush();
    if (line.trim()) blocks.push(<p key={`p${i}`}>{renderInline(line.trim(), `p${i}`)}</p>);
  });
  flush();
  return <>{blocks}</>;
}

export function TableBlock({ table }: { table: TableBlockData }) {
  const columns = table.columns ?? [];
  const rows = table.rows ?? [];
  if (!columns.length || !rows.length) return null;
  assertTableShape(table);

  const caption = table.caption?.trim() || undefined;
  const pinned = columns.map((column) => column.pinned === true);
  // Each pinned column sits after the pinned columns before it.
  const pinIndex = (i: number) => pinned.slice(0, i).filter(Boolean).length;
  const lastPinned = pinned.lastIndexOf(true);
  const cellProps = (i: number) => ({
    "data-pinned": pinned[i] ? "" : undefined,
    "data-pin-edge": i === lastPinned ? "" : undefined,
    style: pinned[i] ? ({ "--pin-index": pinIndex(i) } as CSSProperties) : undefined,
  });

  return (
    <figure className={styles.table}>
      {caption && table.showCaption !== false && <p className={styles.title} aria-hidden="true">{caption}</p>}
      <div className={styles.viewport} role="region" aria-label={caption ?? "Table"} tabIndex={0}>
        <table style={{ "--columns": columns.length } as CSSProperties}>
          {caption && <caption className={styles.caption}>{caption}</caption>}
          <thead>
            <tr>
              {columns.map((column, i) => <th key={column.id ?? i} scope="col" {...cellProps(i)}>{column.text}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={row.id ?? r}>
                {columns.map((column, i) => (
                  <Fragment key={column.id ?? i}>
                    <td {...cellProps(i)}><RichCell text={row.cells?.[i]?.text} /></td>
                  </Fragment>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
