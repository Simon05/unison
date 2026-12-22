import { useLayoutEffect, type RefObject } from "react";

const SELECTED = '[role="radio"][aria-checked="true"]';

/**
 * Places ONE indicator under the selected choice and lets it slide when the selection changes.
 * The first placement and every re-placement after a resize or a font load are done without motion.
 * Measures `offsetLeft` and `offsetTop` of the selected item, so it works in RTL and inside a scrolling list.
 * The list must be `position: relative` and the indicator its child.
 */
export function useSlidingIndicator(listRef: RefObject<HTMLElement | null>, indicatorRef: RefObject<HTMLElement | null>, selectedKey: string | undefined) {
  useLayoutEffect(() => {
    const list = listRef.current;
    const ind = indicatorRef.current;
    if (!list || !ind) return;
    let raf = 0;
    let raf2 = 0;

    const place = () => {
      const el = list.querySelector<HTMLElement>(SELECTED);
      if (!el || el.offsetWidth === 0) {
        ind.setAttribute("data-hidden", "");
        return;
      }
      ind.removeAttribute("data-hidden");
      ind.style.setProperty("--_x", `${el.offsetLeft}px`);
      ind.style.setProperty("--_y", `${el.offsetTop}px`);
      ind.style.setProperty("--_w", `${el.offsetWidth}px`);
      ind.style.setProperty("--_h2", `${el.offsetHeight}px`);
    };

    // Selection changed: slide (only once the first paint is done).
    place();
    if (!ind.hasAttribute("data-ready")) {
      raf = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => ind.setAttribute("data-ready", ""));
      });
    }

    // Size changed: jump, never slide.
    const settle = () => {
      ind.setAttribute("data-instant", "");
      place();
      cancelAnimationFrame(raf2);
      raf2 = requestAnimationFrame(() => ind.removeAttribute("data-instant"));
    };
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(settle);
    ro?.observe(list);
    list.querySelectorAll<HTMLElement>('[role="radio"]').forEach((n) => ro?.observe(n));
    void document.fonts?.ready.then(settle);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(raf2);
      ro?.disconnect();
    };
  }, [listRef, indicatorRef, selectedKey]);
}
