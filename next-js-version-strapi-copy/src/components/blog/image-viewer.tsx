"use client";

import { Maximize2, Minus, Plus, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import styles from "./image-viewer.module.css";

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 5;
const EXIT_MS = 240;

type Point = { x: number; y: number };
const center = (a: Point, b = a) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export type ImageExpandProps = {
  /** Absolute image URL. */
  src: string;
  alt?: string;
  label?: string;
  side?: "left" | "right";
};

/** Expand control, bottom right of its positioned parent. Its icon color follows the luminance of the image beneath it. */
export function ImageExpand({ src, alt = "", label = "Expand Image", side = "right" }: ImageExpandProps) {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const target = button.current;
    const scope = target?.closest("figure") ?? target?.parentElement;
    if (!target || !scope) return;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 12;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return;
    let revision = 0;

    function sample() {
      if (!target || !context || !scope) return;
      const id = ++revision;
      const box = target.getBoundingClientRect();
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;
      const displayed = document.elementsFromPoint(cx, cy).find(
        (element): element is HTMLImageElement => element instanceof HTMLImageElement && scope.contains(element),
      );
      if (!displayed?.naturalWidth || !displayed.currentSrc) return;
      const bitmap = new window.Image();
      bitmap.crossOrigin = "anonymous";
      bitmap.onerror = () => { if (id === revision) setDark(false); };
      bitmap.onload = () => {
        if (id !== revision) return;
        const r = displayed.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const style = getComputedStyle(displayed);
        const fit = style.objectFit === "cover"
          ? Math.max(r.width / bitmap.naturalWidth, r.height / bitmap.naturalHeight)
          : Math.min(r.width / bitmap.naturalWidth, r.height / bitmap.naturalHeight);
        const w = bitmap.naturalWidth * fit;
        const h = bitmap.naturalHeight * fit;
        const [px, py] = style.objectPosition.split(" ").map((p) => parseFloat(p) / 100);
        const left = r.left + (r.width - w) * (Number.isFinite(px) ? px : 0.5);
        const top = r.top + (r.height - h) * (Number.isFinite(py) ? py : 0.5);
        const radius = 11;
        try {
          context.clearRect(0, 0, 12, 12);
          context.drawImage(
            bitmap,
            ((cx - left - radius) * bitmap.naturalWidth) / w, ((cy - top - radius) * bitmap.naturalHeight) / h,
            (radius * 2 * bitmap.naturalWidth) / w, (radius * 2 * bitmap.naturalHeight) / h,
            0, 0, 12, 12,
          );
          const pixels = context.getImageData(0, 0, 12, 12).data;
          let light = 0;
          for (let i = 0; i < pixels.length; i += 4) {
            const luminance = 0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2];
            if ((luminance * pixels[i + 3]) / 255 > 118) light++;
          }
          setDark(light > pixels.length / 8);
        } catch {
          setDark(false); // Tainted canvas: keep the white icon with its shadow.
        }
      };
      bitmap.src = displayed.currentSrc;
    }

    const resize = new ResizeObserver(sample);
    resize.observe(scope);
    const visible = new IntersectionObserver(sample);
    visible.observe(target);
    scope.addEventListener("load", sample, true);
    scope.addEventListener("input", sample);
    return () => {
      revision++;
      resize.disconnect();
      visible.disconnect();
      scope.removeEventListener("load", sample, true);
      scope.removeEventListener("input", sample);
    };
  }, [src]);

  return (
    <>
      <button
        aria-haspopup="dialog"
        aria-label={label}
        className={styles.expand}
        data-dark={dark}
        data-side={side}
        onClick={() => setOpen(true)}
        ref={button}
        type="button"
      >
        <Maximize2 aria-hidden size={20} strokeWidth={2.5} />
      </button>
      {open && createPortal(<ImageViewer alt={alt} onClose={() => { setOpen(false); button.current?.focus(); }} src={src} />, document.body)}
    </>
  );
}

export type ImageViewerProps = { src: string; alt?: string; onClose: () => void };

/** Desktop: floating dialog. Mobile and portrait: bottom sheet. 100% is the fit-to-canvas size. */
export function ImageViewer({ src, alt = "", onClose }: ImageViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const view = useRef({ scale: 1, x: 0, y: 0 });
  const exit = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [percent, setPercent] = useState(100);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (!node.open) node.showModal();
    const frame = requestAnimationFrame(() => setShown(true));
    return () => { cancelAnimationFrame(frame); clearTimeout(exit.current); };
  }, []);

  function requestClose() {
    setShown(false);
    clearTimeout(exit.current);
    exit.current = setTimeout(() => dialog.current?.close(), EXIT_MS);
  }

  function update(scale: number, x: number, y: number) {
    const frame = viewport.current;
    const bitmap = image.current;
    if (!frame || !bitmap) return;
    const fit = Math.min(frame.clientWidth / bitmap.naturalWidth, frame.clientHeight / bitmap.naturalHeight);
    const maxX = Math.max(0, (bitmap.naturalWidth * fit * scale - frame.clientWidth) / 2) || 0;
    const maxY = Math.max(0, (bitmap.naturalHeight * fit * scale - frame.clientHeight) / 2) || 0;
    x = Math.max(-maxX, Math.min(maxX, x));
    y = Math.max(-maxY, Math.min(maxY, y));
    view.current = { scale, x, y };
    bitmap.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    setPercent(Math.round(scale * 100));
  }

  function zoom(factor: number, from?: Point, to = from) {
    const { scale, x, y } = view.current;
    const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, scale * factor));
    const bounds = viewport.current?.getBoundingClientRect();
    const ox = bounds ? bounds.left + bounds.width / 2 : 0;
    const oy = bounds ? bounds.top + bounds.height / 2 : 0;
    const ratio = next / scale;
    update(
      next,
      (to ? to.x - ox : 0) + (x - (from ? from.x - ox : 0)) * ratio,
      (to ? to.y - oy : 0) + (y - (from ? from.y - oy : 0)) * ratio,
    );
  }

  const zoomRef = useRef(zoom);
  useEffect(() => { zoomRef.current = zoom; });

  useEffect(() => {
    const frame = viewport.current;
    if (!frame) return;
    const handler = (event: WheelEvent) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
      zoomRef.current(Math.exp(-delta * 0.01), { x: event.clientX, y: event.clientY });
    };
    frame.addEventListener("wheel", handler, { passive: false });
    return () => frame.removeEventListener("wheel", handler);
  }, []);

  function move(event: PointerEvent<HTMLDivElement>) {
    const active = pointers.current;
    if (!active.has(event.pointerId)) return;
    const [before, secondBefore] = [...active.values()];
    active.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const [after, secondAfter] = [...active.values()];
    const ratio = secondBefore ? distance(after, secondAfter) / Math.max(1, distance(before, secondBefore)) : 1;
    zoom(ratio, center(before, secondBefore), center(after, secondAfter));
  }

  return (
    <dialog
      aria-label="Image Viewer"
      className={styles.dialog}
      data-state={shown ? "open" : "closed"}
      onCancel={(event) => { event.preventDefault(); requestClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) requestClose(); }}
      onClose={onClose}
      ref={dialog}
    >
      <div
        className={styles.canvas}
        data-pannable={percent > 100}
        onLostPointerCapture={(event) => pointers.current.delete(event.pointerId)}
        onPointerDown={(event) => {
          if (event.button !== 0 || pointers.current.size >= 2) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        }}
        onPointerMove={move}
        ref={viewport}
      >
        <Image
          alt={alt}
          className={styles.image}
          draggable={false}
          fill
          quality={90}
          ref={image}
          sizes="(min-width: 1152px) 1152px, 100vw"
          src={src}
        />
      </div>
      <div className={styles.controlsWrap}>
        <div className={styles.controls}>
          <button aria-label="Zoom Out" className={styles.control} disabled={percent <= MIN_ZOOM * 100} onClick={() => zoom(1 / 1.25)} type="button"><Minus aria-hidden size={18} /></button>
          <button aria-label={`Reset Zoom, Currently ${percent}%`} className={`${styles.control} ${styles.percent}`} onClick={() => update(1, 0, 0)} type="button">{percent}%</button>
          <button aria-label="Zoom In" className={styles.control} disabled={percent >= MAX_ZOOM * 100} onClick={() => zoom(1.25)} type="button"><Plus aria-hidden size={18} /></button>
          <button aria-label="Close Image Viewer" className={styles.control} onClick={requestClose} type="button"><X aria-hidden size={20} /></button>
        </div>
      </div>
    </dialog>
  );
}
