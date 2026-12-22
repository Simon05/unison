// Shared motion and measuring helpers for the ChartCard charts. Durations come from Unison tokens at the moment of
// each animation, so a kit can change them and reduced motion is read live.
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

export const reducedMotion = () =>
  typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A Unison token (duration or length) in plain numbers: ms for durations, px for lengths. */
export function tokenNumber(el: Element | null, token: string, fallback: number) {
  const v = el ? getComputedStyle(el).getPropertyValue(token).trim() : "";
  const n = parseFloat(v);
  if (!Number.isFinite(n)) return fallback;
  if (v.endsWith("ms")) return n;
  if (v.endsWith("s") && !v.endsWith("px")) return n * 1000;
  if (v.endsWith("rem")) return n * 16;
  return n;
}

/** Same curve as ease.out: fast start, long soft landing. */
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

/**
 * Moves every value from what is on screen to `target`.
 * - Entrance (from nothing): each value starts a little after the one before it (`groupOf` maps a value to its
 *   category), stagger from `duration.stagger`, capped by `duration.stagger-max`, so bars grow one after another.
 * - New data: everything morphs at once from its current height. Nothing drops to zero to regrow.
 * - A new target mid-flight starts from wherever the values are. Reduced motion lands at once.
 * The entrance waits until the chart is on screen (`visible`), so it plays where people can see it.
 */
export function useValueTween(
  target: number[] | null,
  ref: RefObject<Element | null>,
  visible: boolean,
  groupOf: (i: number) => number = (i) => i,
): number[] | null {
  const [shown, setShown] = useState<number[] | null>(() => (target == null ? null : reducedMotion() ? target : target.map(() => 0)));
  const cur = useRef<number[] | null>(shown);
  const entered = useRef(false);
  const key = target == null ? "" : target.join(",");
  useEffect(() => {
    if (target == null) { cur.current = null; entered.current = false; setShown(null); return; }
    if (!visible && !entered.current) { const z = target.map(() => 0); cur.current = z; setShown(z); return; }
    if (reducedMotion()) { entered.current = true; cur.current = target; setShown(target); return; }
    const sameShape = cur.current != null && cur.current.length === target.length;
    const from = sameShape ? cur.current! : target.map(() => 0);
    const entrance = !entered.current;
    entered.current = true;
    const el = ref.current;
    const ms = tokenNumber(el, "--un-duration-depth", 700);
    const step = entrance ? tokenNumber(el, "--un-duration-stagger", 40) : 0;
    const cap = tokenNumber(el, "--un-duration-stagger-max", 280);
    const delay = (i: number) => Math.min(groupOf(i) * step, cap);
    const total = ms + (entrance ? cap : 0);
    const t0 = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const el2 = now - t0;
      const v = target.map((x, i) => {
        const p = Math.min(1, Math.max(0, (el2 - delay(i)) / ms));
        return from[i] + (x - from[i]) * easeOut(p);
      });
      cur.current = v;
      setShown(v);
      if (el2 < total && !reducedMotion()) raf = requestAnimationFrame(frame);
      else { cur.current = target; setShown(target); }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [key, visible]); // eslint-disable-line react-hooks/exhaustive-deps
  if (target == null) return null;
  if (!shown || shown.length !== target.length) return reducedMotion() ? target : target.map(() => 0);
  return shown;
}

/** The element's content box, kept current. Height comes from a token in CSS, so it never jumps. */
export function useSize(ref: RefObject<Element | null>) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setSize({ w: Math.round(r.width), h: Math.round(r.height) });
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

/** True when the element reads right to left; follows a live change of the page direction. */
export function useRtl(ref: RefObject<Element | null>) {
  const [rtl, setRtl] = useState(false);
  useLayoutEffect(() => {
    const read = () => setRtl(!!ref.current && getComputedStyle(ref.current).direction === "rtl");
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"], subtree: true });
    return () => obs.disconnect();
  }, [ref]);
  return rtl;
}

/** Becomes true once the element has been on screen, and stays true. */
export function useSeen(ref: RefObject<Element | null>) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (typeof IntersectionObserver === "undefined") { setSeen(true); return; }
    const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, seen]);
  return seen;
}
