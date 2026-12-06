"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import { useId, useRef, useState } from "react";
import { ImageExpand } from "./image-viewer";
import { isVideo, mediaSrc, ratioOf, type MediaItem } from "./media";
import styles from "./comparison-block.module.css";

/** Raw `sections.comparison` component. */
export type ComparisonBlockProps = {
  before?: MediaItem | null;
  after?: MediaItem | null;
  caption?: string | null;
  showCaption?: boolean | null;
};

type Side = "before" | "after";
const NAMES: Record<Side, string> = { before: "Before", after: "After" };

export function ComparisonBlock({ before, after, caption, showCaption = true }: ComparisonBlockProps) {
  const id = useId();
  const [position, setPosition] = useState(50);
  const [playing, setPlaying] = useState<Record<Side, boolean>>({ before: false, after: false });
  const [error, setError] = useState("");
  const [measured, setMeasured] = useState<number>();
  const videos = { before: useRef<HTMLVideoElement>(null), after: useRef<HTMLVideoElement>(null) };

  if (!before?.media?.url || !after?.media?.url) return null;
  const areas: { side: Side; item: MediaItem & { media: NonNullable<MediaItem["media"]> } }[] = [
    { side: "before", item: { ...before, media: before.media } },
    { side: "after", item: { ...after, media: after.media } },
  ];
  const ratio = measured ?? (ratioOf(before.media) || ratioOf(after.media) || 16 / 9);
  const hasVideo = areas.some(({ item }) => isVideo(item.media));

  return (
    <figure className={styles.figure}>
      <div className={styles.frame} style={{ aspectRatio: ratio }}>
        {areas.map(({ side, item }) => {
          const src = mediaSrc(item.media.url);
          const alt = item.alt || item.media.alternativeText || "";
          return (
            <div
              className={styles.layer}
              data-side={side}
              key={side}
              style={side === "before" ? { clipPath: `inset(0 ${100 - position}% 0 0)` } : undefined}
            >
              {isVideo(item.media) ? (
                <video
                  aria-label={item.label || `${NAMES[side]} Video`}
                  className={styles.media}
                  id={`${id}-${side}`}
                  muted
                  onEnded={() => setPlaying((p) => ({ ...p, [side]: false }))}
                  onLoadedMetadata={(event) => {
                    const { videoWidth, videoHeight } = event.currentTarget;
                    if (side === "before" && videoWidth && videoHeight) setMeasured(videoWidth / videoHeight);
                  }}
                  onPause={() => setPlaying((p) => ({ ...p, [side]: false }))}
                  onPlay={() => setPlaying((p) => ({ ...p, [side]: true }))}
                  playsInline
                  poster={item.poster?.url ? mediaSrc(item.poster.url) : undefined}
                  preload="metadata"
                  ref={videos[side]}
                  src={src}
                />
              ) : (
                <Image
                  alt={alt}
                  className={styles.media}
                  fill
                  onLoad={(event) => {
                    const { naturalWidth, naturalHeight } = event.currentTarget;
                    if (side === "before" && naturalWidth && naturalHeight && !ratioOf(item.media)) setMeasured(naturalWidth / naturalHeight);
                  }}
                  sizes="(min-width: 1024px) 768px, 100vw"
                  src={src}
                />
              )}
            </div>
          );
        })}
        <div aria-hidden className={styles.chips}>
          <span className={styles.chip}>Before</span>
          <span className={styles.chip}>After</span>
        </div>
        <div className={styles.expands}>
          {areas.map(({ side, item }) => !isVideo(item.media) && (
            <ImageExpand
              alt={item.alt || item.media.alternativeText || ""}
              key={side}
              label={`Expand ${NAMES[side]} Image`}
              side={side === "before" ? "left" : "right"}
              src={mediaSrc(item.media.url)}
            />
          ))}
        </div>
        <input
          aria-label="Before and After Comparison"
          aria-valuetext={`${position}% before, ${100 - position}% after`}
          className={styles.range}
          max={100}
          min={0}
          onChange={(event) => setPosition(event.currentTarget.valueAsNumber)}
          step={1}
          type="range"
          value={position}
        />
        <span aria-hidden className={styles.line} style={{ left: `${position}%` }} />
        <span aria-hidden className={styles.handle} style={{ left: `clamp(24px, ${position}%, 100% - 24px)` }}>
          <ChevronLeft size={15} strokeWidth={3} />
          <ChevronRight size={15} strokeWidth={3} />
        </span>
      </div>
      {hasVideo && (
        <div>
          <div className={styles.playback}>
            {areas.filter(({ item }) => isVideo(item.media)).map(({ side }) => (
              <button
                aria-controls={`${id}-${side}`}
                aria-label={`${playing[side] ? "Pause" : "Play"} ${NAMES[side]} Video`}
                className={styles.play}
                key={side}
                onClick={() => {
                  const video = videos[side].current;
                  if (!video) return;
                  setError("");
                  if (video.paused) void video.play().catch(() => setError(`The ${NAMES[side]} Video Could Not Be Played.`));
                  else video.pause();
                }}
                type="button"
              >
                {playing[side] ? <Pause aria-hidden size={16} /> : <Play aria-hidden size={16} />}
                {playing[side] ? "Pause" : "Play"} {NAMES[side]}
              </button>
            ))}
          </div>
          <p className={styles.error} role="status">{error}</p>
        </div>
      )}
      {caption && <figcaption className={showCaption === false ? "sr-only" : styles.caption}>{caption}</figcaption>}
    </figure>
  );
}
