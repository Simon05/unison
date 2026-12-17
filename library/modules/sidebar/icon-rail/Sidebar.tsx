import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from './icons';
import './styles.css';

export type RailPage = { id: string; label: string; badge?: ReactNode };
export type RailArea = { id: string; label: string; icon: ReactNode; pages: RailPage[] };

export type IconRailProps = {
  areas: RailArea[];
  /** The current page id. */
  active: string;
  onSelect: (pageId: string) => void;
  logo?: ReactNode;
  footer?: ReactNode;
  defaultPinned?: boolean;
  labels?: { nav?: string; pin?: string; unpin?: string };
};

const HOVER_INTENT = 120; // ms before a hover opens the panel; keeps quick passes quiet

/** Icon rail with a flyout panel per area. */
export function IconRail({ areas, active, onSelect, logo, footer, defaultPinned = false, labels = {} }: IconRailProps) {
  const activeArea = areas.find((a) => a.pages.some((p) => p.id === active))?.id ?? areas[0]?.id;
  const [open, setOpen] = useState<string | null>(defaultPinned ? activeArea : null);
  const [pinned, setPinned] = useState(defaultPinned);
  const [shown, setShown] = useState(open); // keeps content during the close animation
  const timer = useRef<number>(0);
  const railRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);
  const uid = useId();

  useEffect(() => { if (open) setShown(open); }, [open]);
  useEffect(() => { setPinned(defaultPinned); setOpen(defaultPinned ? activeArea : null); }, [defaultPinned]);

  useLayoutEffect(() => {
    const el = railRef.current?.querySelector<HTMLElement>(`[data-area="${CSS.escape(activeArea ?? '')}"]`);
    const mark = markRef.current;
    if (!el || !mark) return;
    mark.style.transform = `translateY(${el.offsetTop}px)`;
    mark.style.blockSize = `${el.offsetHeight}px`;
    if (!placed.current) requestAnimationFrame(() => { placed.current = true; mark.dataset.ready = ''; });
  }, [activeArea]);

  const openSoon = (id: string) => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(id), open ? 0 : HOVER_INTENT);
  };
  const closeSoon = () => {
    clearTimeout(timer.current);
    if (!pinned) timer.current = window.setTimeout(() => setOpen(null), HOVER_INTENT * 2);
  };
  const toggle = (id: string) => {
    if (pinned && open === id) { setPinned(false); setOpen(null); return; }
    setPinned(true); setOpen(id);
  };
  const close = (focusRail = true) => {
    const id = open;
    setPinned(false); setOpen(null);
    if (focusRail && id) railRef.current?.querySelector<HTMLElement>(`[data-area="${CSS.escape(id)}"]`)?.focus();
  };
  const onRailKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = [...(railRef.current?.querySelectorAll<HTMLElement>('[data-area]') ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
    }
    if (e.key === 'Escape') close();
    const inward = getComputedStyle(e.currentTarget).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    if (e.key === inward && open) { e.preventDefault(); panelRef.current?.querySelector<HTMLElement>('.rail-page')?.focus(); }
  };

  const area = areas.find((a) => a.id === shown);
  const panelId = `${uid}-panel`;

  return (
    <div className="rail-wrap" data-pinned={pinned || undefined} onPointerLeave={(e) => e.pointerType === 'mouse' && closeSoon()} onPointerEnter={() => clearTimeout(timer.current)}>
      <nav className="rail" aria-label={labels.nav ?? 'Main'}>
        {logo && <div className="rail-logo">{logo}</div>}
        <div className="rail-items" ref={railRef} onKeyDown={onRailKey}>
          <span className="rail-mark" ref={markRef} aria-hidden="true" />
          {areas.map((a) => (
            <button key={a.id} type="button" className="rail-btn" data-area={a.id}
              aria-label={a.label} aria-expanded={open === a.id} aria-controls={panelId}
              data-current={a.id === activeArea || undefined} data-open={open === a.id || undefined}
              onPointerEnter={(e) => e.pointerType === 'mouse' && !pinned && openSoon(a.id)}
              onClick={() => toggle(a.id)}>
              {a.icon}
              <span className="rail-tip" aria-hidden="true">{a.label}</span>
            </button>
          ))}
        </div>
        {footer && <div className="rail-footer">{footer}</div>}
      </nav>
      <section id={panelId} ref={panelRef} className="rail-panel" data-open={open ? '' : undefined} aria-label={area?.label}
        inert={!open || undefined} onKeyDown={(e) => e.key === 'Escape' && close()}>
        {area && (
          <div className="rail-panel-inner" key={area.id}>
            <div className="rail-panel-head">
              <h2>{area.label}</h2>
              <button type="button" className="rail-pin"
                aria-label={pinned ? labels.unpin ?? 'Close panel' : labels.pin ?? 'Keep panel open'}
                onClick={() => (pinned ? close(true) : setPinned(true))}>
                <Icon name={pinned ? 'pushpin-off' : 'pushpin'} />
              </button>
            </div>
            <ul role="list">
              {area.pages.map((p) => (
                <li key={p.id}>
                  <button type="button" className="rail-page" aria-current={p.id === active ? 'page' : undefined}
                    onClick={() => { onSelect(p.id); if (!pinned || matchMedia('(max-width: 640px)').matches) close(true); }}>
                    <span className="rail-page-label">{p.label}</span>
                    {p.badge != null && <span className="rail-badge">{p.badge}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
