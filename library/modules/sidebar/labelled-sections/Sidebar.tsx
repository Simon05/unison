import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from './icons';
import './styles.css';

export type NavItem = { id: string; label: string; icon?: ReactNode; badge?: ReactNode };
export type NavSection = { id: string; label?: string; items: NavItem[] };

export type SidebarProps = {
  sections: NavSection[];
  active: string;
  onSelect: (id: string) => void;
  /** Top of the sidebar, for example a workspace switcher. */
  header?: ReactNode;
  footer?: ReactNode;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  labels?: { nav?: string; collapse?: string; expand?: string };
};

/** Labelled sections sidebar. Sections with a label fold; one highlight slides to the current page. */
export function Sidebar({ sections, active, onSelect, header, footer, collapsed = false, onCollapsedChange, labels = {} }: SidebarProps) {
  const [folded, setFolded] = useState<Record<string, boolean>>({});
  const listRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  // One tooltip for the collapsed state, outside the scrolling list so it is never cut off.
  const asideRef = useRef<HTMLElement>(null);
  const [tip, setTip] = useState<{ text: string; y: number } | null>(null);
  const showTip = (el: EventTarget & HTMLElement, text: string) => {
    if (!collapsed || !asideRef.current) return;
    const a = asideRef.current.getBoundingClientRect(), b = el.getBoundingClientRect();
    setTip({ text, y: b.top - a.top + b.height / 2 });
  };
  const hideTip = () => setTip(null);

  // Place the single highlight on the active item. First placement has no transition.
  useLayoutEffect(() => {
    const list = listRef.current;
    const mark = markRef.current;
    if (!list || !mark) return;
    const place = () => {
      const el = list.querySelector<HTMLElement>(`[data-id="${CSS.escape(active)}"]`);
      const cut = el?.closest('[inert]'); // in a folded section; an inert parent, such as a closed drawer, does not count
      const hidden = !el || (cut && list.contains(cut));
      if (hidden) { mark.style.opacity = '0'; return; }
      mark.style.opacity = '1';
      mark.style.transform = `translateY(${el.offsetTop}px)`;
      mark.style.blockSize = `${el.offsetHeight}px`;
      if (!placed.current) requestAnimationFrame(() => { placed.current = true; mark.dataset.ready = ''; });
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(list);
    list.addEventListener('transitionend', place);
    return () => { ro.disconnect(); list.removeEventListener('transitionend', place); };
  }, [active, folded, collapsed]);

  return (
    <aside className="sbl" ref={asideRef} data-collapsed={collapsed || undefined}>
      {header && <div className="sbl-header">{header}</div>}
      <nav className="sbl-nav" aria-label={labels.nav ?? 'Main'}>
        <div className="sbl-list" ref={listRef}>
          <span className="sbl-mark" ref={markRef} aria-hidden="true" />
          {sections.map((section) => {
            const isFolded = !!folded[section.id] && !collapsed;
            const body = (
              <ul className="sbl-items" role="list">
                {section.items.map((item) => (
                  <li key={item.id}>
                    <button type="button" className="sbl-item" data-id={item.id}
                      aria-current={item.id === active ? 'page' : undefined}
                      aria-label={collapsed ? item.label : undefined}
                      onPointerEnter={(e) => e.pointerType === 'mouse' && showTip(e.currentTarget, item.label)} onPointerLeave={hideTip}
                      onFocus={(e) => e.currentTarget.matches(':focus-visible') && showTip(e.currentTarget, item.label)} onBlur={hideTip}
                      onClick={() => onSelect(item.id)}>
                      {item.icon && <span className="sbl-icon">{item.icon}</span>}
                      <span className="sbl-label">{item.label}</span>
                      {item.badge != null && <span className="sbl-badge">{item.badge}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            );
            if (!section.label) return <div key={section.id} className="sbl-section">{body}</div>;
            const bodyId = `sbl-${section.id}`;
            return (
              <div key={section.id} className="sbl-section">
                <button type="button" className="sbl-section-head" aria-expanded={!isFolded} aria-controls={bodyId}
                  tabIndex={collapsed ? -1 : 0}
                  onClick={() => setFolded((f) => ({ ...f, [section.id]: !f[section.id] }))}>
                  <span>{section.label}</span>
                  <Icon name="chevron-down" className="sbl-chevron" />
                </button>
                <div className="sbl-fold" id={bodyId} data-open={!isFolded || undefined} inert={isFolded || undefined}>
                  <div className="sbl-fold-inner">{body}</div>
                </div>
              </div>
            );
          })}
        </div>
      </nav>
      <div className="sbl-footer">
        {footer}
        {onCollapsedChange && (
          <button type="button" className="sbl-item sbl-toggle" aria-expanded={!collapsed}
            aria-label={collapsed ? labels.expand ?? 'Expand sidebar' : labels.collapse ?? 'Collapse sidebar'}
            onClick={() => onCollapsedChange(!collapsed)}>
            <span className="sbl-icon"><Icon name="sidebar-left" /></span>
            <span className="sbl-label">{labels.collapse ?? 'Collapse sidebar'}</span>
          </button>
        )}
      </div>
      {collapsed && tip && <span className="sbl-tip" aria-hidden="true" style={{ insetBlockStart: tip.y }}>{tip.text}</span>}
    </aside>
  );
}
