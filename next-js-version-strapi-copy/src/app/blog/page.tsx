import type { Metadata } from "next";
import { getBlogPosts } from "@/lib/content";
import { BlogPostCard } from "@/components/blog/post-card";
import { EntryGrid } from "@/components/blog/article-layout";
import styles from "@/components/blog/article-layout.module.css";

export const metadata: Metadata = { title: "Blog" };

export default async function BlogPage() {
  const posts = await getBlogPosts().catch(() => []);
  return (
    <EntryGrid
      title="Blog"
      entries={posts}
      base="/blog"
      empty="No Posts Yet. Check Back Soon."
      card={(p, i) => (
        <div key={p.slug} className={styles.enter} style={{ "--i": Math.min(i, 8) } as React.CSSProperties}>
          <BlogPostCard post={p} />
        </div>
      )}
    />
  );
}
