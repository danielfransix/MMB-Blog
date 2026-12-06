import styles from "./blog-text.module.css";

export type HeadingBlockProps = {
  text: string;
  level?: "h2" | "h3" | "h4" | "h5" | "h6";
  size?: "compact" | "small";
};

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function HeadingBlock({ text, level = "h2", size = "compact" }: HeadingBlockProps) {
  const Tag = level;
  return (
    <Tag
      id={level === "h2" ? slugify(text) : undefined}
      className={`${styles.heading} ${size === "small" ? styles.headingSmall : styles.headingCompact}`}
    >
      {text}
    </Tag>
  );
}

export default HeadingBlock;
