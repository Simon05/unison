// Motion helpers for this piece: counters, tweens, size and direction. Self-contained so the piece copies on its own.
import { useEffect, useRef, useState, type RefObject } from 'react';

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A Unison duration token in milliseconds, read from the element so kits can change it. */
export function duration(el: Element | null, token: string, fallback: number) {
  const v = el ? getComputedStyle(el).getPropertyValue(token).trim() : '';
  const n = parseFloat(v);
  if (!Number.isFinite(n)) return fallback;
  return v.endsWith('ms') ? n : v.endsWith('s') ? n * 1000 : n;
}

/** Same shape as ease.out: fast start, long soft landing. */
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

/**
 * Moves from the values on screen to `target`, so a change never jumps or restarts from zero. Interruptible: a new
 * target starts from wherever the last one was. With reduced motion it lands at once. Arrays must keep their length.
 */
export function useTween<T extends number | number[]>(target: T | null, ref: RefObject<Element | null>, token = '--un-duration-depth'): T | null {
  // First paint already shows the starting point (zero, or the value itself with reduced motion), never the final
  // value for one frame and then zero: that flash is what makes a counter look like it jumps.
  const [shown, setShown] = useState<T | null>(() => (target == null ? null : reduced() ? target : ((Array.isArray(target) ? target.map(() => 0) : 0) as T)));
  const cur = useRef<T | null>(shown);
  useEffect(() => {
    if (target == null) { cur.current = null; setShown(null); return; }
    const zero = (Array.isArray(target) ? target.map(() => 0) : 0) as T;
    const from = cur.current != null && len(cur.current) === len(target) ? cur.current : zero;
    if (reduced()) { cur.current = target; setShown(target); return; }
    const ms = duration(ref.current, token, 700);
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      const k = easeOut(p);
      const v = (Array.isArray(target)
        ? (target as number[]).map((x, i) => (from as number[])[i] + (x - (from as number[])[i]) * k)
        : (from as number) + ((target as number) - (from as number)) * k) as T;
      cur.current = v;
      setShown(v);
      if (p < 1 && !reduced()) raf = requestAnimationFrame(step);
      else { cur.current = target; setShown(target); }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [Array.isArray(target) ? (target as number[]).join(',') : target]); // eslint-disable-line react-hooks/exhaustive-deps
  if (target == null) return null;
  // Between a target appearing and the first frame, show the start, not the end.
  return shown ?? (reduced() ? target : ((Array.isArray(target) ? target.map(() => 0) : 0) as T));
}
const len = (x: unknown) => (Array.isArray(x) ? x.length : -1);

/** The element's width, kept current. */
export function useWidth(ref: RefObject<Element | null>) {
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

/** True when the element reads right to left; follows a live change of the page direction. */
export function useRtl(ref: RefObject<Element | null>) {
  const [rtl, setRtl] = useState(false);
  useEffect(() => {
    const read = () => setRtl(!!ref.current && getComputedStyle(ref.current).direction === 'rtl');
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] });
    return () => obs.disconnect();
  }, [ref]);
  return rtl;
}
