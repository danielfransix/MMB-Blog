import type { PostSummary } from "@/lib/content-types";
import { BlogPostCard } from "./post-card";
import styles from "./blog-text.module.css";

export type RelatedPostsBlockProps = { posts: PostSummary[]; title?: string | null };

export function RelatedPostsBlock({ posts, title }: RelatedPostsBlockProps) {
  const shown = (posts ?? []).slice(0, 2);
  if (!shown.length) return null;
  return (
    <section className={styles.related} aria-labelledby="related-posts-title">
      <h2 id="related-posts-title" className={styles.relatedTitle}>{title || "Related Posts"}</h2>
      <div className={styles.relatedGrid}>
        {shown.map((p) => (
          <BlogPostCard key={p.documentId ?? p.id ?? p.slug} post={p} />
        ))}
      </div>
    </section>
  );
}

export default RelatedPostsBlock;
