"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useId, useRef, useState, type PointerEvent } from "react";
import type { MediaItem } from "./media";
import { isVideo, mediaSrc, ratioOf } from "./media";
import { ImageExpand } from "./image-viewer";
import styles from "./media-carousel-block.module.css";

/** Raw `sections.media-carousel` component. */
export type MediaCarouselBlockProps = {
  items?: MediaItem[] | null;
  caption?: string | null;
  showCaption?: boolean | null;
};

const GAP = 12;

export function MediaCarouselBlock({ items: raw, caption, showCaption = true }: MediaCarouselBlockProps) {
  const id = useId();
  const track = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; scroll: number; moved: boolean; id: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });
  const [dragging, setDragging] = useState(false);
  const [measured, setMeasured] = useState<Record<string, number>>({});

  const items = (raw ?? []).filter((item): item is MediaItem & { media: NonNullable<MediaItem["media"]> } => !!item.media?.url);
  if (!items.length) return null;
  const many = items.length > 1;

  // Slides share the widest aspect ratio, so the shortest item defines the height and taller ones are cropped.
  const ratio = items.reduce((widest, { media }) => Math.max(widest, measured[media.url] ?? ratioOf(media)), 0) || 16 / 9;

  function measure(url: string, width: number, height: number) {
    if (width <= 0 || height <= 0) return;
    setMeasured((current) => (current[url] === width / height ? current : { ...current, [url]: width / height }));
  }

  const slide = () => track.current?.firstElementChild as HTMLElement | null;
  const step = () => (slide() ? slide()!.offsetWidth + GAP : 0);
  // First slide sits left, last right, the ones between are centered.
  const centerOffset = () => (track.current && slide() ? (track.current.clientWidth - slide()!.offsetWidth) / 2 : 0);
  const indexAt = (left: number) => (step() ? Math.max(0, Math.min(Math.round((left + centerOffset()) / step()), items.length - 1)) : 0);

  function go(next: number) {
    const viewport = track.current;
    if (!viewport || !step()) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    viewport.scrollTo({ left: Math.max(0, next * step() - centerOffset()), behavior: reduce ? "instant" : "smooth" });
  }

  function dragStart(event: PointerEvent<HTMLUListElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0 || !track.current) return;
    if ((event.target as HTMLElement).closest("video, button, a")) return;
    drag.current = { x: event.clientX, scroll: track.current.scrollLeft, moved: false, id: event.pointerId };
  }

  function dragMove(event: PointerEvent<HTMLUListElement>) {
    const state = drag.current;
    const viewport = track.current;
    if (!state || !viewport) return;
    const dx = event.clientX - state.x;
    if (!state.moved && Math.abs(dx) < 4) return;
    if (!state.moved) {
      state.moved = true;
      try { viewport.setPointerCapture(state.id); } catch { /* pointer is gone */ }
      setDragging(true);
    }
    viewport.scrollLeft = state.scroll - dx;
  }

  function dragEnd(event: PointerEvent<HTMLUListElement>) {
    const state = drag.current;
    const viewport = track.current;
    drag.current = null;
    if (!state?.moved || !viewport) return;
    const dx = event.clientX - state.x;
    let target = indexAt(viewport.scrollLeft);
    if (Math.abs(dx) > 40 && target === indexAt(state.scroll)) target += dx < 0 ? 1 : -1;
    setDragging(false);
    go(Math.max(0, Math.min(target, items.length - 1)));
  }

  return (
    <figure className={styles.figure}>
      <div className={styles.stage}>
        <ul
          aria-label={caption || "Media Carousel"}
          aria-roledescription="carousel"
          className={styles.track}
          data-draggable={many}
          data-dragging={dragging}
          id={id}
          onDragStart={(event) => event.preventDefault()}
          onKeyDown={(event) => {
            if (!many) return;
            if (event.key === "ArrowRight") { event.preventDefault(); go(index + 1); }
            if (event.key === "ArrowLeft") { event.preventDefault(); go(index - 1); }
          }}
          onPointerCancel={dragEnd}
          onPointerDown={dragStart}
          onPointerMove={dragMove}
          onPointerUp={dragEnd}
          onScroll={(event) => {
            const viewport = event.currentTarget;
            const atEnd = viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 2;
            setIndex(atEnd ? items.length - 1 : indexAt(viewport.scrollLeft));
            setEdges({ start: viewport.scrollLeft <= 2, end: atEnd });
          }}
          ref={track}
          tabIndex={many ? 0 : undefined}
        >
          {items.map((item, i) => {
            const src = mediaSrc(item.media.url);
            const alt = item.alt || item.media.alternativeText || "";
            return (
              <li
                aria-label={`${i + 1} of ${items.length}`}
                aria-roledescription="slide"
                className={styles.slide}
                data-single={!many}
                key={item.id ?? `${src}-${i}`}
                role="group"
                style={{ aspectRatio: ratio }}
              >
                {isVideo(item.media) ? (
                  <video
                    aria-label={item.label || alt || "Video"}
                    className={styles.media}
                    controls
                    onLoadedMetadata={(event) => measure(item.media.url, event.currentTarget.videoWidth, event.currentTarget.videoHeight)}
                    playsInline
                    poster={item.poster?.url ? mediaSrc(item.poster.url) : undefined}
                    preload="metadata"
                    src={src}
                  />
                ) : (
                  <>
                    <Image
                      alt={alt}
                      className={styles.media}
                      fill
                      onLoad={(event) => measure(item.media.url, event.currentTarget.naturalWidth, event.currentTarget.naturalHeight)}
                      sizes="(min-width: 1024px) 680px, 88vw"
                      src={src}
                    />
                    <ImageExpand alt={alt} src={src} />
                  </>
                )}
              </li>
            );
          })}
        </ul>
        {many && (
          <>
            <div aria-hidden className={`${styles.fade} ${styles.fadeStart}`} data-hidden={edges.start} />
            <div aria-hidden className={`${styles.fade} ${styles.fadeEnd}`} data-hidden={edges.end} />
          </>
        )}
      </div>
      {many && (
        <div className={styles.nav}>
          <button aria-controls={id} aria-label="Previous Slide" className={styles.arrow} disabled={index === 0} onClick={() => go(index - 1)} type="button">
            <ChevronLeft aria-hidden size={20} />
          </button>
          <span aria-live="polite" className={styles.count}>{index + 1} of {items.length}</span>
          <button aria-controls={id} aria-label="Next Slide" className={styles.arrow} disabled={index >= items.length - 1} onClick={() => go(index + 1)} type="button">
            <ChevronRight aria-hidden size={20} />
          </button>
        </div>
      )}
      {caption && <figcaption className={showCaption === false ? "sr-only" : styles.caption}>{caption}</figcaption>}
    </figure>
  );
}
