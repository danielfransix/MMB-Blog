import styles from "./blog-text.module.css";

export type CalloutBlockProps = { title: string; body: string };

export function CalloutBlock({ title, body }: CalloutBlockProps) {
  return (
    <aside className={styles.callout}>
      <p className={styles.calloutTitle}>{title}</p>
      <p className={styles.calloutBody}>{body}</p>
    </aside>
  );
}

export default CalloutBlock;
