import { useRef, useState, type ReactNode } from 'react';
import { Icon } from './icons';
import './styles.css';

export type InsetItem = { id: string; label: string; icon?: ReactNode; dot?: string; badge?: ReactNode };
export type InsetGroup = { id: string; label?: string; items: InsetItem[] };

export type InsetSidebarProps = {
  groups: InsetGroup[];
  active: string;
  onSelect: (id: string) => void;
  header?: ReactNode;
  /** Content above the footer, for example a usage meter. Hidden when collapsed. */
  aside?: ReactNode;
  footer?: ReactNode;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  labels?: { nav?: string; collapse?: string; expand?: string };
};

/** Floating inset sidebar: a soft panel inside the page margin. Pair it with .inset-content for the page panel. */
export function InsetSidebar({ groups, active, onSelect, header, aside, footer, collapsed = false, onCollapsedChange, labels = {} }: InsetSidebarProps) {
  // One tooltip for the collapsed state, outside the scrolling list so it is never cut off.
  const asideRef = useRef<HTMLElement>(null);
  const [tip, setTip] = useState<{ text: string; y: number } | null>(null);
  const showTip = (el: EventTarget & HTMLElement, text: string) => {
    if (!collapsed || !asideRef.current) return;
    const a = asideRef.current.getBoundingClientRect(), b = el.getBoundingClientRect();
    setTip({ text, y: b.top - a.top + b.height / 2 });
  };
  const hideTip = () => setTip(null);
  return (
    <aside className="inset" ref={asideRef} data-collapsed={collapsed || undefined}>
      <div className="inset-top">
        {header}
        {onCollapsedChange && (
          <button type="button" className="inset-collapse" aria-expanded={!collapsed}
            aria-label={collapsed ? labels.expand ?? 'Expand sidebar' : labels.collapse ?? 'Collapse sidebar'}
            onClick={() => onCollapsedChange(!collapsed)}>
            <Icon name="sidebar-left" />
          </button>
        )}
      </div>
      <nav className="inset-nav" aria-label={labels.nav ?? 'Main'}>
        {groups.map((g) => (
          <div key={g.id} className="inset-group">
            {g.label && <p className="inset-group-label">{g.label}</p>}
            <ul role="list">
              {g.items.map((it) => (
                <li key={it.id}>
                  <button type="button" className="inset-item" aria-current={it.id === active ? 'page' : undefined}
                    aria-label={collapsed ? it.label : undefined}
                      onPointerEnter={(e) => e.pointerType === 'mouse' && showTip(e.currentTarget, it.label)} onPointerLeave={hideTip}
                      onFocus={(e) => e.currentTarget.matches(':focus-visible') && showTip(e.currentTarget, it.label)} onBlur={hideTip}
                      onClick={() => onSelect(it.id)}>
                    <span className="inset-icon">{it.dot ? <span className="inset-dot" style={{ background: it.dot }} /> : it.icon}</span>
                    <span className="inset-label">{it.label}</span>
                    {it.badge != null && <span className="inset-badge">{it.badge}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      {aside && <div className="inset-aside">{aside}</div>}
      {footer && <div className="inset-footer">{footer}</div>}
      {collapsed && tip && <span className="inset-tip" aria-hidden="true" style={{ insetBlockStart: tip.y }}>{tip.text}</span>}
    </aside>
  );
}
