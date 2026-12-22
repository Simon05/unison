import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "../../Button/Button";
import { formatNumber, useLocale, useWords } from "../../locale/locale";
import { cx } from "../../shared/cx";
import "../overlay.css";
import "./Coachmark.css";

export interface TourStep {
  id?: string;
  /** What to highlight: a CSS selector, an element, or a function returning one. Missing or not found: a centred card. */
  target?: string | HTMLElement | (() => HTMLElement | null);
  title: string;
  text: ReactNode;
}

export type TourCloseReason = "skip" | "finish" | "escape";

export interface CoachmarkProps {
  steps: TourStep[];
  open: boolean;
  /** Current step, from 0. */
  index: number;
  onIndexChange: (index: number) => void;
  /** The tour ended: skipped, finished, or Escape. */
  onClose: (reason: TourCloseReason) => void;
  className?: string;
}

const PAD = 8; // space between the target and the spotlight edge
const GAP = 12; // space between the spotlight and the card
const MARGIN = 16; // space kept from the viewport edge

interface Box { x: number; y: number; w: number; h: number }

function resolve(target: TourStep["target"]): HTMLElement | null {
  if (!target) return null;
  if (typeof target === "string") return document.querySelector<HTMLElement>(target);
  if (typeof target === "function") return target();
  return target;
}

/** A product tour: a spotlight with a scrim, and a card with the step. */
export function Coachmark({ steps, open, index, onIndexChange, onClose, className }: CoachmarkProps) {
  const w = useWords();
  const { locale } = useLocale();
  const uid = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<Box | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const step = steps[index];
  const last = index >= steps.length - 1;

  const measure = useCallback(() => {
    const el = step ? resolve(step.target) : null;
    if (!el) { setSpot(null); return; }
    const r = el.getBoundingClientRect();
    setSpot({ x: r.left - PAD, y: r.top - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2 });
  }, [step]);

  // Bring the target into view, then keep the spotlight on it while the page scrolls or resizes.
  useEffect(() => {
    if (!open || !step) return;
    const el = resolve(step.target);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ block: "center", inline: "nearest", behavior: reduce ? "auto" : "smooth" });
    measure();
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    const ro = el && typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (el) ro?.observe(el);
    return () => { window.removeEventListener("scroll", measure, true); window.removeEventListener("resize", measure); ro?.disconnect(); };
  }, [open, step, measure]);

  // Place the card under the target, or over it when there is no room, or in the middle when there is no target.
  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!open || !card) return;
    const cw = card.offsetWidth, ch = card.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    if (!spot) { setPos({ x: (vw - cw) / 2, y: (vh - ch) / 2 }); return; }
    const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi));
    const x = clamp(spot.x + spot.w / 2 - cw / 2, MARGIN, vw - cw - MARGIN);
    const below = spot.y + spot.h + GAP;
    const above = spot.y - GAP - ch;
    const y = below + ch <= vh - MARGIN ? below : above >= MARGIN ? above : clamp(vh - ch - MARGIN, MARGIN, vh);
    setPos({ x, y });
  }, [open, spot, index]);

  // The card is hidden until it has a place, and a hidden button cannot take focus.
  const placed = open && pos !== null;
  useEffect(() => { if (placed) cardRef.current?.querySelector<HTMLElement>("[data-primary]")?.focus({ preventScroll: true }); }, [placed, index]);
  // Focus goes back to where it was when the tips end.
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    return () => before?.focus({ preventScroll: true });
  }, [open]);

  if (!open || !step || typeof document === "undefined") return null;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") { e.stopPropagation(); onClose("escape"); return; }
    if (e.key !== "Tab") return;
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("button:not([disabled])"));
    if (!items.length) return;
    const first = items[0], lastEl = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
  };

  return createPortal(
    <div className={cx("un-coachmark un-layer-modal", className)} data-centered={spot ? undefined : ""}>
      {spot ? (
        <div className="un-coachmark__spot" aria-hidden="true" style={{ transform: `translate(${spot.x}px, ${spot.y}px)`, inlineSize: spot.w, blockSize: spot.h }} />
      ) : (
        <div className="un-coachmark__scrim" aria-hidden="true" />
      )}
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-label={w.tour}
        aria-labelledby={`${uid}-title`}
        aria-describedby={`${uid}-text`}
        className="un-coachmark__card un-overlay-surface"
        style={{ transform: pos ? `translate(${pos.x}px, ${pos.y}px)` : undefined, visibility: pos ? undefined : "hidden" }}
        onKeyDown={onKeyDown}
      >
        <h2 id={`${uid}-title`} className="un-overlay-title un-coachmark__title">{step.title}</h2>
        <div id={`${uid}-text`} className="un-overlay-description">{step.text}</div>
        <div className="un-coachmark__footer">
          <span className="un-coachmark__count" aria-live="polite">{`${formatNumber(index + 1, locale)} ${w.of} ${formatNumber(steps.length, locale)}`}</span>
          <div className="un-coachmark__actions">
            {!last ? <Button variant="ghost" size="sm" onClick={() => onClose("skip")}>{w.skip}</Button> : null}
            {index > 0 ? <Button variant="secondary" size="sm" onClick={() => onIndexChange(index - 1)}>{w.previous}</Button> : null}
            <Button size="sm" data-primary="" onClick={() => (last ? onClose("finish") : onIndexChange(index + 1))}>{last ? w.finish : w.next}</Button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export interface UseTourOptions {
  onClose?: (reason: TourCloseReason) => void;
}

/** State for a tour. `<Coachmark {...tour.props} />`, then call `tour.start()` at the moment it helps, once. */
export function useTour(steps: TourStep[], options: UseTourOptions = {}) {
  const [index, setIndex] = useState<number | null>(null);
  const start = useCallback((at = 0) => setIndex(at), []);
  const stop = useCallback(() => setIndex(null), []);
  const { onClose } = options;
  const props: CoachmarkProps = {
    steps,
    open: index !== null,
    index: index ?? 0,
    onIndexChange: setIndex,
    onClose: (reason) => { setIndex(null); onClose?.(reason); },
  };
  return { props, start, stop, active: index !== null, index: index ?? 0 };
}
