import Image from "next/image";
import Link from "next/link";
import { getStrapiMedia } from "@/lib/strapi";
import type { PostSummary } from "@/lib/content-types";
import styles from "./blog-text.module.css";

export type PostCardProps = {
  href: string;
  title: string;
  imageSrc?: string | null;
  imageAlt?: string;
  /** Opaque backdrop colour for transparent images. */
  backdrop?: string | null;
  /** "grid" is the standard card; "hero" is the same card with a larger title for carousels. */
  variant?: "grid" | "hero";
  priority?: boolean;
};

/** The one card used everywhere (blog, projects, home, hero): framed 3:2 image plus title. */
export function PostCard({ href, title, imageSrc, imageAlt = "", backdrop, variant = "grid", priority = false }: PostCardProps) {
  return (
    <article className={styles.card}>
      <Link href={href} className={styles.cardLink}>
        <div className={styles.cardMedia} style={backdrop ? { background: backdrop } : undefined}>
          {imageSrc ? (
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              priority={priority}
              sizes={variant === "hero" ? "(max-width: 768px) 90vw, 35vw" : "(max-width: 640px) 100vw, 400px"}
              className={styles.cardImg}
            />
          ) : null}
        </div>
        <h3 className={variant === "hero" ? styles.cardTitleHero : styles.cardTitle}>{title}</h3>
      </Link>
    </article>
  );
}

export type BlogPostCardProps = { post: PostSummary; base?: string };

export function BlogPostCard({ post, base = "/blog" }: BlogPostCardProps) {
  return (
    <PostCard
      href={`${base}/${post.slug}`}
      title={post.title}
      imageSrc={post.thumbnail ? getStrapiMedia(post.thumbnail.url) : null}
      imageAlt={post.thumbnail?.alternativeText ?? ""}
      backdrop={post.thumbnail?.backdrop}
    />
  );
}

export default BlogPostCard;
