"use client";

import { Check, ChevronDown } from "lucide-react";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import styles from "./dropdown.module.css";

export type DropdownOption<T extends string | number> = { value: T; label: string; disabled?: boolean };

export type DropdownProps<T extends string | number> = {
  /** Accessible name of the trigger and menu (Title Case). */
  label: string;
  value: T;
  options: readonly DropdownOption<T>[];
  onValueChange: (value: T) => void;
  /** Which edge of the trigger the menu opens from. */
  side?: "top" | "bottom";
  align?: "start" | "center" | "end";
  /** Id of the element this control acts on. */
  controls?: string;
  disabled?: boolean;
  className?: string;
};

const SHEET_QUERY = "(max-width: 760px), (orientation: portrait)";
const GAP = 8;
const EXIT_MS = 220;

export function Dropdown<T extends string | number>({
  label, value, options, onValueChange, side = "bottom", align = "start", controls, disabled, className,
}: DropdownProps<T>) {
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [container, setContainer] = useState<Element | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLUListElement>(null);
  const exit = useRef<ReturnType<typeof setTimeout>>(undefined);
  const menuId = useId();
  const current = options.find((option) => option.value === value);

  const close = useCallback((restoreFocus = true) => {
    setShown(false);
    clearTimeout(exit.current);
    exit.current = setTimeout(() => setMounted(false), EXIT_MS);
    if (restoreFocus) trigger.current?.focus();
  }, []);

  function open() {
    clearTimeout(exit.current);
    setSheet(window.matchMedia(SHEET_QUERY).matches);
    setContainer(document.fullscreenElement ?? document.body);
    setMounted(true);
  }

  // Position the menu next to the trigger before it paints, then start the enter transition.
  useLayoutEffect(() => {
    const node = menu.current;
    const anchor = trigger.current;
    if (!mounted || !node || !anchor) return;
    if (!sheet) {
      const rect = anchor.getBoundingClientRect();
      const width = node.offsetWidth;
      const height = node.offsetHeight;
      const left = align === "start" ? rect.left : align === "end" ? rect.right - width : rect.left + rect.width / 2 - width / 2;
      node.style.left = `${Math.max(8, Math.min(left, window.innerWidth - width - 8))}px`;
      const top = side === "top" ? rect.top - GAP - height : rect.bottom + GAP;
      node.style.top = `${Math.max(8, Math.min(top, window.innerHeight - height - 8))}px`;
      node.style.setProperty("--shift", side === "top" ? "4px" : "-4px");
      node.style.setProperty("--origin", `${align === "start" ? "0%" : align === "end" ? "100%" : "50%"} ${side === "top" ? "100%" : "0%"}`);
    }
    const frame = requestAnimationFrame(() => {
      setShown(true);
      node.querySelector<HTMLElement>('[aria-selected="true"]')?.focus({ preventScroll: false });
    });
    return () => cancelAnimationFrame(frame);
  }, [mounted, sheet, side, align]);

  useEffect(() => {
    if (!mounted) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menu.current?.contains(target) && !trigger.current?.contains(target)) close(false);
    };
    const onDismiss = () => close(false);
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("resize", onDismiss);
    window.addEventListener("scroll", onDismiss, { passive: true, capture: true });
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("resize", onDismiss);
      window.removeEventListener("scroll", onDismiss, true);
    };
  }, [mounted, close]);

  useEffect(() => () => clearTimeout(exit.current), []);

  function onMenuKey(event: KeyboardEvent<HTMLUListElement>) {
    const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="option"]:not([aria-disabled="true"])')];
    const index = items.indexOf(document.activeElement as HTMLElement);
    const focus = (next: number) => items[(next + items.length) % items.length]?.focus();
    switch (event.key) {
      case "Escape": event.preventDefault(); event.stopPropagation(); close(); break;
      case "ArrowDown": event.preventDefault(); focus(index + 1); break;
      case "ArrowUp": event.preventDefault(); focus(index < 0 ? -1 : index - 1); break;
      case "Home": event.preventDefault(); focus(0); break;
      case "End": event.preventDefault(); focus(items.length - 1); break;
      case "Tab": close(false); break;
    }
  }

  function choose(option: DropdownOption<T>) {
    if (option.disabled) return;
    onValueChange(option.value);
    close();
  }

  const state = shown ? "open" : "closed";

  return (
    <div className={`${styles.root} ${className ?? ""}`}>
      <button
        aria-controls={controls}
        aria-expanded={mounted}
        aria-haspopup="listbox"
        aria-label={label}
        className={styles.trigger}
        disabled={disabled}
        onClick={() => (mounted && shown ? close() : open())}
        onKeyDown={(event) => {
          if ((event.key === "ArrowDown" || event.key === "ArrowUp") && !mounted) { event.preventDefault(); open(); }
        }}
        ref={trigger}
        type="button"
      >
        <span>{current?.label}</span>
        <ChevronDown aria-hidden className={styles.caret} size={12} strokeWidth={3} />
      </button>
      {mounted && container && createPortal(
        <>
          {sheet && <div aria-hidden className={`${styles.overlay} ${styles.sheetOverlay}`} data-state={state} />}
          <ul
            aria-label={label}
            className={`${styles.menu} ${sheet ? styles.sheet : ""}`}
            data-state={state}
            id={menuId}
            onKeyDown={onMenuKey}
            ref={menu}
            role="listbox"
          >
            {sheet && <li aria-hidden className={styles.handle} role="presentation" />}
            {options.map((option) => (
              <li
                aria-disabled={option.disabled || undefined}
                aria-selected={option.value === value}
                className={styles.option}
                key={option.value}
                onClick={() => choose(option)}
                onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); choose(option); } }}
                role="option"
                tabIndex={option.value === value ? 0 : -1}
              >
                {option.label}
                {option.value === value && <Check aria-hidden size={14} strokeWidth={3} />}
              </li>
            ))}
          </ul>
        </>,
        container,
      )}
    </div>
  );
}
