"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import type { ArticleHeading } from "@/lib/headings";
import styles from "./article-contents.module.css";

const label = "Table of Contents";
const wideLandscape = "(min-width: 960px) and (orientation: landscape)";

function isRegularClick(event: MouseEvent<HTMLAnchorElement>) {
  return event.button === 0 && !event.defaultPrevented && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;
}

function focusHeading(id: string) {
  const heading = document.getElementById(id);
  if (!heading) return;
  if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });
}

export function ArticleContents({ headings }: { headings: readonly ArticleHeading[] }) {
  const [footerInView, setFooterInView] = useState(false);
  // Fade the mobile bar away while the page footer is on screen.
  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => setFooterInView(entry.isIntersecting));
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);
  const [activeId, setActiveId] = useState(headings[0]?.id);
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const popup = useRef<HTMLElement>(null);
  const select = useRef<((id: string) => void) | null>(null);
  const popupId = useId();

  useEffect(() => {
    const targets = headings.flatMap(({ id }) => {
      const el = document.getElementById(id);
      return el ? [el] : [];
    });
    const first = targets[0];
    if (!first) return;

    let frame = 0;
    let timer = 0;
    let locked = false; // true while a clicked link's scroll is in flight

    const release = () => { window.clearTimeout(timer); locked = false; };
    const settleSoon = () => { window.clearTimeout(timer); timer = window.setTimeout(release, 160); };
    const choose = (id: string) => { locked = true; setActiveId(id); settleSoon(); };

    const track = () => {
      if (locked) { settleSoon(); return; }
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (locked) return;
        const line = Math.min(96, window.innerHeight / 5);
        const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
        let current = first;
        for (const heading of targets) {
          if (heading.getBoundingClientRect().top > line) break;
          current = heading;
        }
        const last = targets[targets.length - 1];
        setActiveId(atBottom && last.getBoundingClientRect().top < window.innerHeight ? last.id : current.id);
      });
    };

    const syncHash = () => {
      const target = targets.find((t) => window.location.hash === "#" + t.id);
      if (target) choose(target.id);
      else { release(); track(); }
    };

    const wide = window.matchMedia(wideLandscape);
    const closeOnWide = () => { if (wide.matches) popup.current?.hidePopover?.(); };

    select.current = choose;
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("resize", track);
    window.addEventListener("hashchange", syncHash);
    // Any user input hands control back to the scroll position.
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchstart", release, { passive: true });
    window.addEventListener("keydown", release);
    wide.addEventListener("change", closeOnWide);
    syncHash();
    return () => {
      select.current = null;
      window.removeEventListener("scroll", track);
      window.removeEventListener("resize", track);
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchstart", release);
      window.removeEventListener("keydown", release);
      wide.removeEventListener("change", closeOnWide);
      window.cancelAnimationFrame(frame);
      release();
    };
  }, [headings]);

  // Slide the rail marker to the active link.
  useLayoutEffect(() => {
    const rail = list.current;
    const active = rail?.querySelector<HTMLAnchorElement>('[aria-current="location"]');
    if (!rail || !active) return;
    const place = () => {
      rail.style.setProperty("--marker-offset", active.offsetTop + "px");
      rail.style.setProperty("--marker-height", active.offsetHeight + "px");
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(rail);
    observer.observe(active);
    return () => observer.disconnect();
  }, [activeId]);

  if (!headings.length) return null;

  function follow(event: MouseEvent<HTMLAnchorElement>, id: string, sheet: boolean) {
    if (!isRegularClick(event)) return;
    select.current?.(id);
    window.requestAnimationFrame(() => focusHeading(id));
    if (sheet) popup.current?.hidePopover?.();
  }

  const links = (sheet: boolean) =>
    headings.map(({ id, text }) => (
      <li key={id}>
        <a
          aria-current={id === activeId ? "location" : undefined}
          className={styles.link}
          href={"#" + id}
          onClick={(event) => follow(event, id, sheet)}
        >
          {text}
        </a>
      </li>
    ));

  return (
    <>
      <nav aria-label={label} className={styles.rail}>
        <p className={styles.heading}>{label}</p>
        <ol className={styles.railLinks} ref={list}>{links(false)}</ol>
      </nav>

      <div className={styles.mobileBar} data-hidden={footerInView}>
        <button
          aria-controls={popupId}
          aria-expanded={open}
          className={styles.trigger}
          popoverTarget={popupId}
          popoverTargetAction="toggle"
          type="button"
        >
          {label}
          <svg aria-hidden fill="none" height="16" viewBox="0 0 16 16" width="16">
            <path d="m3 6 5 5 5-5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </svg>
        </button>
      </div>

      <nav
        aria-label={label}
        className={styles.popup}
        id={popupId}
        onToggle={(event) => {
          const isOpen = event.nativeEvent instanceof ToggleEvent && event.nativeEvent.newState === "open";
          setOpen(isOpen);
          if (!isOpen) return;
          const nav = event.currentTarget;
          (nav.querySelector<HTMLAnchorElement>('[aria-current="location"]') ?? nav.querySelector("a"))?.focus({ preventScroll: true });
        }}
        popover="auto"
        ref={popup}
      >
        <ol>{links(true)}</ol>
      </nav>
    </>
  );
}
