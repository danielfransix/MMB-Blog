import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./home-section.module.css";

type HomeSectionProps = { title: string; href: string; actionLabel: string; children: ReactNode };

export function HomeSection({ title, href, actionLabel, children }: HomeSectionProps) {
  return (
    <section className="page-section-container">
      <div className="page-content-wrapper">
        <div className="page-content-inner">
          <div className={styles.section}>
            <div className={styles.layout}>
              <h3 className={`page-title-main ${styles.title}`}>{title}</h3>
              <div className={`page-posts-grid ${styles.grid}`}>{children}</div>
              <Link href={href} className={styles.action}>
                <button className="page-view-all-button">{actionLabel}</button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
