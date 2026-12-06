import { BlocksRenderer, type BlocksContent } from "@strapi/blocks-react-renderer";
import { renderMarkdown } from "./markdown";
import styles from "./blog-text.module.css";

export type RichTextBlockProps = {
  /** Strapi `richtext` is markdown (string); a blocks array is also accepted. */
  body: string | BlocksContent | null | undefined;
};

export function RichTextBlock({ body }: RichTextBlockProps) {
  if (!body || (Array.isArray(body) && body.length === 0)) return null;
  return (
    <div className={styles.prose}>
      {typeof body === "string" ? renderMarkdown(body) : <BlocksRenderer content={body} />}
    </div>
  );
}

export default RichTextBlock;
