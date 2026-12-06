import { renderInline } from "./markdown";
import styles from "./blog-text.module.css";

type Size = "xs" | "sm" | "base" | "lg" | "xl" | "2xl" | "3xl" | "4xl";
type Weight = "auto" | "medium" | "semibold" | "bold";

export type QuoteBlockProps = {
  texts: { id?: number; body: string; size?: Size; weight?: Weight }[];
};

export function QuoteBlock({ texts }: QuoteBlockProps) {
  if (!texts?.length) return null;
  return (
    <blockquote className={styles.quote}>
      {texts.map((t, i) => {
        const weight = t.weight && t.weight !== "auto" ? t.weight : i === 0 ? "bold" : "medium";
        return (
          <p key={t.id ?? i} className={styles[`q_${t.size ?? "xl"}_${weight}`]}>
            {renderInline(t.body.replace(/\s*\n\s*/g, " "), `q${i}`)}
          </p>
        );
      })}
    </blockquote>
  );
}

export default QuoteBlock;
