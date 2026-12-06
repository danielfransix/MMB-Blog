"use client";

import { Maximize, Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import Image from "next/image";
import { useCallback, useId, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { StrapiMedia } from "@/lib/content-types";
import { Dropdown } from "./dropdown";
import { mediaSrc } from "./media";
import styles from "./video-block.module.css";

/** Raw `sections.video` component. */
export type VideoBlockProps = {
  video?: StrapiMedia | null;
  poster?: StrapiMedia | null;
  autoplay?: boolean | null;
  showControls?: boolean | null;
  label?: string | null;
  caption?: string | null;
  showCaption?: boolean | null;
};

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => ({ value: rate, label: `${rate}×` }));

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return "00:00";
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const h = Math.floor(m / 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${pad(m % 60)}:${pad(total % 60)}` : `${pad(m)}:${pad(total % 60)}`;
}

function Skip({ forward }: { forward?: boolean }) {
  const Icon = forward ? RotateCw : RotateCcw;
  return (
    <span aria-hidden className={styles.skipIcon}>
      <Icon size={36} strokeWidth={1.75} />
      <span>10</span>
    </span>
  );
}

export function VideoBlock({ video, poster, autoplay = false, showControls = true, label, caption, showCaption = true }: VideoBlockProps) {
  const id = useId();
  const frame = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLVideoElement | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);
  const [active, setActive] = useState(false);
  const [measured, setMeasured] = useState<number>();

  const attach = useCallback((element: HTMLVideoElement | null) => {
    player.current = element;
    if (element) {
      setDuration(element.duration);
      setPlaying(!element.paused);
    }
  }, []);

  if (!video?.url) return null;
  const ratio = measured ?? (video.width && video.height ? video.width / video.height : 16 / 9);
  const ready = Number.isFinite(duration) && duration > 0;
  const controls = showControls !== false;

  // Touch and pen reveal the controls for a few seconds; mouse hover is handled in CSS.
  function wake(event: PointerEvent) {
    if (event.pointerType === "mouse") return;
    setActive(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setActive(false), 3000);
  }

  function toggle() {
    const el = player.current;
    if (!el) return;
    if (el.paused) void el.play().catch(() => undefined);
    else el.pause();
  }

  function skip(seconds: number) {
    const el = player.current;
    if (el && ready) el.currentTime = Math.max(0, Math.min(el.duration, el.currentTime + seconds));
  }

  function fullscreen() {
    const el = player.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (frame.current?.requestFullscreen) void frame.current.requestFullscreen();
    else el?.webkitEnterFullscreen?.();
  }

  return (
    <figure className={styles.figure}>
      <div
        className={styles.frame}
        data-active={active}
        data-idle-play={playing ? "false" : "true"}
        data-paused={!playing && started}
        onPointerDown={wake}
        ref={frame}
        style={{ aspectRatio: ratio } as CSSProperties}
      >
        <video
          aria-label={label || caption || "Video"}
          autoPlay={!!autoplay}
          className={styles.video}
          id={id}
          loop={!!autoplay && !controls}
          muted={!!autoplay}
          onClick={toggle}
          onDurationChange={(event) => setDuration(event.currentTarget.duration)}
          onLoadedMetadata={(event) => {
            const el = event.currentTarget;
            if (el.videoWidth && el.videoHeight) setMeasured(el.videoWidth / el.videoHeight);
            // Without an uploaded poster, show a scene from the video rather than a black first frame.
            if (!autoplay && !poster && !started && el.currentTime === 0) el.currentTime = Math.min(1, el.duration * 0.1);
          }}
          onPause={() => setPlaying(false)}
          onPlay={(event) => {
            if (!started) {
              setStarted(true);
              if (!poster) event.currentTarget.currentTime = 0;
            }
            setPlaying(true);
          }}
          onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
          playsInline
          preload="metadata"
          ref={attach}
          src={mediaSrc(video.url)}
        />
        {poster?.url && !autoplay && (
          <Image
            alt=""
            aria-hidden
            className={styles.poster}
            data-hidden={started}
            fill
            sizes="(min-width: 1024px) 768px, 100vw"
            src={mediaSrc(poster.url)}
          />
        )}
        <div aria-hidden className={styles.scrim} />
        {(controls || !autoplay) && (
          <div className={styles.center}>
            {controls ? (
              <button aria-controls={id} aria-label="Back 10 Seconds" className={`${styles.button} ${styles.big} ${styles.skip}`} disabled={!ready} onClick={() => skip(-10)} type="button">
                <Skip />
              </button>
            ) : <span />}
            <button aria-controls={id} aria-label={playing ? "Pause" : "Play"} className={`${styles.button} ${styles.main} ${styles.play}`} onClick={toggle} type="button">
              {playing ? <Pause aria-hidden fill="currentColor" size={44} /> : <Play aria-hidden fill="currentColor" size={44} />}
            </button>
            {controls ? (
              <button aria-controls={id} aria-label="Forward 10 Seconds" className={`${styles.button} ${styles.big} ${styles.skip}`} disabled={!ready} onClick={() => skip(10)} type="button">
                <Skip forward />
              </button>
            ) : <span />}
          </div>
        )}
        {controls && (
          <div className={styles.lower}>
            <span aria-label="Elapsed Time" className={styles.time}>{formatTime(time)}</span>
            <input
              aria-controls={id}
              aria-label="Seek"
              aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
              className={styles.seek}
              disabled={!ready}
              max={ready ? duration : 0}
              min={0}
              onChange={(event) => { if (player.current) player.current.currentTime = Number(event.currentTarget.value); }}
              step="any"
              style={{ "--progress": `${ready ? (time / duration) * 100 : 0}%` } as CSSProperties}
              type="range"
              value={ready ? time : 0}
            />
            <span aria-label="Duration" className={styles.time}>{formatTime(duration)}</span>
            <Dropdown
              align="center"
              className={styles.speed}
              controls={id}
              label="Playback Speed"
              onValueChange={(next) => {
                setRate(next);
                if (player.current) player.current.playbackRate = next;
              }}
              options={RATES}
              side="top"
              value={rate}
            />
            <button aria-label="Toggle Fullscreen" className={`${styles.button} ${styles.small}`} onClick={fullscreen} type="button">
              <Maximize aria-hidden size={22} />
            </button>
          </div>
        )}
      </div>
      {caption && <figcaption className={showCaption === false ? "sr-only" : styles.caption}>{caption}</figcaption>}
    </figure>
  );
}
