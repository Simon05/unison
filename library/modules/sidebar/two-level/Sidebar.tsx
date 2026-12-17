import { useState, type ReactNode } from 'react';
import { Icon } from './icons';
import './styles.css';

export type ListItem = { id: string; label: string; icon?: ReactNode; count?: ReactNode; dot?: string };
export type ListGroup = { id: string; label?: string; items: ListItem[] };
export type Area = { id: string; label: string; short?: string; icon: ReactNode; groups: ListGroup[]; action?: ReactNode };

export type TwoLevelProps = {
  areas: Area[];
  area: string;
  onAreaChange: (id: string) => void;
  active: string;
  onSelect: (id: string) => void;
  listOpen?: boolean;
  onListOpenChange?: (open: boolean) => void;
  logo?: ReactNode;
  footer?: ReactNode;
  labels?: { areas?: string; hide?: string; show?: string };
};

/** Two-level sidebar: area rail plus a list column for the current area. */
export function TwoLevel({ areas, area, onAreaChange, active, onSelect, listOpen = true, onListOpenChange, logo, footer, labels = {} }: TwoLevelProps) {
  const [folded, setFolded] = useState<Record<string, boolean>>({});
  const current = areas.find((a) => a.id === area) ?? areas[0];
  return (
    <div className="tl" data-list={listOpen ? 'open' : 'closed'}>
      <nav className="tl-rail" aria-label={labels.areas ?? 'Areas'}>
        {logo && <div className="tl-logo">{logo}</div>}
        <ul role="list" className="tl-areas">
          {areas.map((a) => (
            <li key={a.id}>
              <button type="button" className="tl-area" aria-current={a.id === current.id ? 'true' : undefined}
                onClick={() => { onAreaChange(a.id); if (!listOpen) onListOpenChange?.(true); }}>
                <span className="tl-area-icon">{a.icon}</span>
                <span className="tl-area-label">{a.short ?? a.label}</span>
              </button>
            </li>
          ))}
        </ul>
        {footer && <div className="tl-rail-footer">{footer}</div>}
      </nav>
      <nav className="tl-list" aria-label={current.label} inert={!listOpen || undefined}>
        <div className="tl-list-inner" key={current.id}>
          <div className="tl-list-head">
            <h2>{current.label}</h2>
            {current.action}
          </div>
          {current.groups.map((g) => {
            const isFolded = !!folded[`${current.id}:${g.id}`];
            const items = (
              <ul role="list" className="tl-items">
                {g.items.map((it) => (
                  <li key={it.id}>
                    <button type="button" className="tl-item" aria-current={it.id === active ? 'page' : undefined} onClick={() => onSelect(it.id)}>
                      {it.dot ? <span className="tl-dot" style={{ background: it.dot }} aria-hidden="true" /> : it.icon && <span className="tl-item-icon">{it.icon}</span>}
                      <span className="tl-item-label">{it.label}</span>
                      {it.count != null && <span className="tl-count">{it.count}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            );
            if (!g.label) return <div key={g.id}>{items}</div>;
            return (
              <div key={g.id} className="tl-group">
                <button type="button" className="tl-group-head" aria-expanded={!isFolded}
                  onClick={() => setFolded((f) => ({ ...f, [`${current.id}:${g.id}`]: !isFolded }))}>
                  <Icon name="chevron-down" />
                  {g.label}
                </button>
                <div className="tl-fold" data-open={!isFolded || undefined} inert={isFolded || undefined}><div>{items}</div></div>
              </div>
            );
          })}
        </div>
      </nav>
      {onListOpenChange && (
        <button type="button" className="tl-toggle" aria-expanded={listOpen}
          aria-label={listOpen ? labels.hide ?? 'Hide list' : labels.show ?? 'Show list'}
          onClick={() => onListOpenChange(!listOpen)}>
          <Icon name="chevron-left" />
        </button>
      )}
    </div>
  );
}
