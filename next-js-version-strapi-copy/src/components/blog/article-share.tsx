"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./article-contents.module.css";

export function ArticleShare({ title }: { title: string }) {
  const [status, setStatus] = useState("");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function announce(message: string) {
    setStatus(message);
    window.clearTimeout(timer.current);
    if (message) timer.current = window.setTimeout(() => setStatus(""), 3000);
  }

  async function share() {
    const url = new URL(window.location.href);
    url.hash = "";
    try {
      if (navigator.share) {
        await navigator.share({ title, url: url.href });
        announce("");
        return;
      }
      await navigator.clipboard.writeText(url.href);
      announce("Link Copied");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      announce("Could Not Share The Link. Copy The Address From Your Browser.");
    }
  }

  return (
    <div className="inline-flex items-center gap-3">
      <button
        className="inline-flex min-h-11 items-center gap-2 rounded-md px-0 type-text-base-medium text-gray-700 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hover-green)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--hover-green)] motion-reduce:transition-none"
        onClick={() => void share()}
        type="button"
      >
        <svg aria-hidden fill="none" height="16" viewBox="0 0 16 16" width="16">
          <path d="M8 10V2m0 0L5 5m3-3 3 3M3 8v5h10V8" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
        </svg>
        Share
      </button>
      <p className="m-0 type-text-sm-medium text-gray-600" role="status">
        {status && <span className={styles.feedback}>{status}</span>}
      </p>
    </div>
  );
}
