import Image from "next/image";
import type { StrapiMedia } from "@/lib/content-types";
import { ImageExpand } from "./image-viewer";
import { mediaSrc } from "./media";
import styles from "./image-block.module.css";

/** Raw `sections.image` component. */
export type ImageBlockProps = {
  image?: StrapiMedia | null;
  caption?: string | null;
  showCaption?: boolean | null;
};

export function ImageBlock({ image, caption, showCaption = true }: ImageBlockProps) {
  if (!image?.url) return null;
  const src = mediaSrc(image.url);
  const alt = image.alternativeText || "";
  return (
    <figure className={styles.figure}>
      <div className={styles.frame}>
        <Image
          alt={alt}
          className={styles.image}
          height={image.height || 810}
          sizes="(min-width: 1024px) 768px, 100vw"
          src={src}
          width={image.width || 1440}
        />
        <ImageExpand alt={alt} src={src} />
      </div>
      {/* A hidden caption stays available to assistive technology. */}
      {caption && <figcaption className={showCaption === false ? "sr-only" : styles.caption}>{caption}</figcaption>}
    </figure>
  );
}
