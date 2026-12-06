import Link from "next/link";
import type { CategoryRef } from "@/lib/content-types";
import styles from "./blog-text.module.css";

export type BreadcrumbProps = { category?: CategoryRef | null };

export function Breadcrumb({ category }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
      <ol>
        <li>
          {category ? <Link href="/blog">Blog</Link> : <span aria-current="page">Blog</span>}
        </li>
        {category ? (
          <li>
            <span aria-current="page">{category.name}</span>
          </li>
        ) : null}
      </ol>
    </nav>
  );
}

export default Breadcrumb;
