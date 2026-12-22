// Small gallery controls on top of @unison/core. Anything Core already has (Button, Checkbox, Switch, Popover, Tooltip) is used as is.
import { useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Button, Menu, MenuContent, MenuRadioGroup, MenuRadioItem, MenuTrigger, Tooltip } from '@unison/core';
import { Ico } from './Ico';

/**
 * One indicator that slides to the current item. It writes --x --y --w --h on the container, and data-placed once it
 * has a position, so the first placement never animates and the server-rendered page already shows the right item.
 */
export function useIndicator(ref: RefObject<HTMLElement | null>, key: string) {
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const place = () => {
      const el = box.querySelector<HTMLElement>('[data-on]');
      if (!el) return;
      box.style.setProperty('--x', `${el.offsetLeft}px`);
      box.style.setProperty('--y', `${el.offsetTop}px`);
      box.style.setProperty('--w', `${el.offsetWidth}px`);
      box.style.setProperty('--h', `${el.offsetHeight}px`);
    };
    const edges = () => {
      box.toggleAttribute('data-more-l', box.scrollLeft > 1);
      box.toggleAttribute('data-more-r', box.scrollLeft + box.clientWidth < box.scrollWidth - 1);
    };
    place();
    edges();
    box.dataset.placed = '';
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => { box.dataset.animate = ''; }));
    // A resize must follow at once, not glide.
    const ro = new ResizeObserver(() => { place(); edges(); });
    ro.observe(box);
    box.addEventListener('scroll', edges, { passive: true });
    return () => { box.removeEventListener('scroll', edges); cancelAnimationFrame(raf); ro.disconnect(); };
  }, [key]);
}

export type SegItem = { value: string; label: string; icon?: ReactNode; text?: ReactNode; lang?: string };

/** Segmented choice. Real radio inputs, so arrow keys and screen readers work without extra code. */
export function Segmented({ label, items, value, onChange, disabled, plain }: { label: string; items: SegItem[]; value: string; onChange: (v: string) => void; disabled?: boolean; plain?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const name = useId();
  useIndicator(ref, value);
  return (
    <div className="seg" role="radiogroup" aria-label={label} ref={ref} data-disabled={disabled || undefined}>
      <span className="seg-mark" aria-hidden="true" />
      {items.map((it) => {
        const item = (
          <label key={it.value} className="seg-item" data-on={it.value === value ? '' : undefined} data-icon={it.icon ? '' : undefined}>
            <input type="radio" name={name} value={it.value} checked={it.value === value} disabled={disabled} aria-label={it.label} onChange={() => onChange(it.value)} />
            {it.icon ?? <span lang={it.lang}>{it.text ?? it.label}</span>}
          </label>
        );
        return !plain && (it.icon || it.text) ? <Tooltip key={it.value} content={it.label} side="bottom">{item}</Tooltip> : item;
      })}
    </div>
  );
}

/** Square icon button with a tooltip that carries its name. */
export function IconButton({ label, icon, onClick, href, disabled }: { label: string; icon: ReactNode; onClick?: () => void; href?: string; disabled?: boolean }) {
  return (
    <Tooltip content={label} side="bottom">
      {href
        ? <a className="icon-btn" href={href} target="_blank" rel="noopener" aria-label={label}>{icon}</a>
        : <button type="button" className="icon-btn" aria-label={label} onClick={onClick} disabled={disabled}>{icon}</button>}
    </Tooltip>
  );
}

export function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); } catch { return; }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };
  return [copied, copy] as const;
}

/** Copies without opening anything. Sits on top of a picture, so it is icon-only with its name in the tooltip. */
export function CopyIcon({ text, label }: { text: string; label: string }) {
  const [copied, copy] = useCopy(text);
  return (
    <Tooltip content={copied ? 'Copied, paste it in Claude' : label} side="bottom">
      <button type="button" className="icon-btn copy-icon" aria-label={label} onClick={copy}>
        <span className="swap" data-done={copied || undefined}>
          <span className="swap-a"><Ico name="copy" /></span>
          <span className="swap-b"><Ico name="check" /></span>
        </span>
        <span className="sr" aria-live="polite">{copied ? 'Copied, paste it in Claude' : ''}</span>
      </button>
    </Tooltip>
  );
}

/** Copy button. The answer appears where the person is looking, and the width never changes. */
export function CopyButton({ text, label, done = 'Copied', variant = 'primary', className }: { text: string; label: string; done?: string; variant?: 'primary' | 'secondary'; className?: string }) {
  const [copied, copy] = useCopy(text);
  return (
    <Button variant={variant} className={className} onClick={copy}>
      <span className="swap" data-done={copied || undefined}>
        <span className="swap-a" aria-hidden={copied}><Ico name="copy" />{label}</span>
        <span className="swap-b" aria-hidden={!copied}><Ico name="check" />{done}</span>
      </span>
      <span className="sr" aria-live="polite">{copied ? done : ''}</span>
    </Button>
  );
}

export type Choice = { value: string; label: string; icon?: ReactNode; count?: number; disabled?: boolean };

/**
 * Quiet dropdown: "Label  Value ⌄". One choice from a list, with a check on the current one. Opens from the trigger
 * (Core Menu), closes on pick. Use it where a segmented control would not fit (more than a few options, or many in a row).
 */
export function Dropdown({ label, icon, value, items, onChange, heading, className = '' }: { label: string; icon?: ReactNode; value: string; items: Choice[]; onChange: (v: string) => void; heading?: string; className?: string }) {
  const current = items.find((i) => i.value === value);
  return (
    <Menu>
      <MenuTrigger className={`drop ${className}`} aria-label={`${label}: ${current?.label ?? value}`}>
        {icon}<span className="drop-k">{label}</span><span className="drop-v">{current?.label ?? value}</span><Ico name="chevron-down" className="drop-caret" />
      </MenuTrigger>
      <MenuContent className="lib-menu" align="start">
        {heading && <div className="lib-menu-h" aria-hidden="true">{heading}</div>}
        <MenuRadioGroup value={value} onValueChange={(v) => onChange(v as string)}>
          {items.map((it) => (
            <MenuRadioItem key={it.value} value={it.value} disabled={it.disabled} closeOnClick>
              <span className="mi">{it.icon}<span className="mi-l">{it.label}</span>{it.count !== undefined && <span className="mi-n">{it.count}</span>}</span>
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
