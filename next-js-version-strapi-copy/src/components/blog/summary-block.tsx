import styles from "./blog-text.module.css";

export type SummaryBlockProps = {
  items: { id?: number; label: string; body: string }[];
};

export function SummaryBlock({ items }: SummaryBlockProps) {
  if (!items?.length) return null;
  return (
    <section className={styles.summary} aria-labelledby="article-summary-title">
      <h2 id="article-summary-title" className={styles.summaryTitle}>Article Summary</h2>
      <ul className={styles.summaryList}>
        {items.map((it, i) => (
          <li key={it.id ?? i}>
            <strong>{it.label}</strong> <span>{it.body}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default SummaryBlock;
