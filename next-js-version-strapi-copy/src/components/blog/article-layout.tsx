import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { getStrapiMedia } from "@/lib/strapi";
import type { CategoryRef, PostSummary } from "@/lib/content-types";
import type { ArticleHeading } from "@/lib/headings";
import { ArticleContents } from "./article-contents";
import { ArticleShare } from "./article-share";
import { BlogPostCard } from "./post-card";
import text from "./blog-text.module.css";
import styles from "./article-layout.module.css";

type LayoutProps = {
  breadcrumb: ReactNode;
  title: string;
  summary?: string | null;
  cover?: PostSummary["thumbnail"];
  headings: readonly ArticleHeading[];
  children: ReactNode;
};

export function SectionBreadcrumb({ section, href, category }: { section: string; href: string; category?: CategoryRef | null }) {
  return (
    <nav aria-label="Breadcrumb" className={text.breadcrumb}>
      <ol>
        <li>{category ? <Link href={href}>{section}</Link> : <span aria-current="page">{section}</span>}</li>
        {category ? (
          <li>
            <span aria-current="page">{category.name}</span>
          </li>
        ) : null}
      </ol>
    </nav>
  );
}

export function ArticleLayout({ breadcrumb, title, summary, cover, headings, children }: LayoutProps) {
  const coverSrc = cover?.url ? getStrapiMedia(cover.url) : null;
  return (
    <main className={styles.page}>
      <div className={styles.layout}>
        <div className={styles.main}>
          <header className={`${styles.header} ${styles.enter}`}>
            {breadcrumb}
            <h1 className={styles.title}>{title}</h1>
            {summary ? <p className={styles.summary}>{summary}</p> : null}
          </header>
          {coverSrc ? (
            <div className={`${styles.cover} ${styles.enter}`} style={{ "--i": 1 } as React.CSSProperties}>
              <Image src={coverSrc} alt={cover?.alternativeText ?? ""} fill priority sizes="(min-width: 1024px) 832px, 100vw" />
            </div>
          ) : null}
          <article className={`${styles.column} ${styles.enter}`} style={{ "--i": 2 } as React.CSSProperties}>
            {children}
          </article>
        </div>
        <aside className={styles.aside}>
          <ArticleContents headings={headings} />
          <div className={styles.share}>
            <ArticleShare title={title} />
          </div>
        </aside>
      </div>
    </main>
  );
}

export function EntryCard({ entry, base }: { entry: PostSummary; base: string; index?: number }) {
  return <BlogPostCard post={entry} base={base} />;
}

export function EntryGrid({ title, entries, base, empty, card }: { title: string; entries: PostSummary[]; base: string; empty: string; card?: (e: PostSummary, i: number) => ReactNode }) {
  return (
    <main className={styles.page}>
      <h1 className={`${styles.listTitle} ${styles.enter}`}>{title}</h1>
      {entries.length ? (
        <div className={styles.grid}>
          {entries.map((e, i) => card?.(e, i) ?? <EntryCard key={e.slug} entry={e} base={base} index={i} />)}
        </div>
      ) : (
        <p className={styles.empty}>{empty}</p>
      )}
    </main>
  );
}
