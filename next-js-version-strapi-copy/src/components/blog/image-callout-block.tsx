import Image from "next/image";
import { getStrapiMedia } from "@/lib/strapi";
import type { StrapiMedia } from "@/lib/content-types";
import styles from "./blog-text.module.css";

export type ImageCalloutBlockProps = {
  image?: StrapiMedia | null;
  title?: string | null;
  showTitle?: boolean;
  body: string;
};

export function ImageCalloutBlock({ image, title, showTitle = true, body }: ImageCalloutBlockProps) {
  const src = image ? getStrapiMedia(image.url) : null;
  return (
    <aside className={styles.imageCallout} data-has-image={src ? "" : undefined}>
      <div className={styles.imageCalloutContent}>
        {showTitle && title ? <h3 className={styles.imageCalloutTitle}>{title}</h3> : null}
        <p className={styles.imageCalloutBody}>{body}</p>
      </div>
      {src ? (
        <div className={styles.imageCalloutMedia}>
          <Image
            src={src}
            alt={image?.alternativeText ?? ""}
            fill
            sizes="(max-width: 640px) 100vw, 320px"
            className={styles.imageCalloutImg}
          />
        </div>
      ) : null}
    </aside>
  );
}

export default ImageCalloutBlock;
