// Same behaviour as Dialog, DialogBody and AlertDialog in @unison/core, copied so this piece stands on its own.
import { AlertDialog as BaseAlert } from '@base-ui/react/alert-dialog';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { useEffect, useId, useRef, useState, type ReactElement, type ReactNode, type RefObject } from 'react';
import { Icon } from './icons';
import './styles.css';

type Container = HTMLElement | RefObject<HTMLElement | null> | null | undefined;
const resolve = (c: Container) => (c && 'current' in c ? c.current : c) ?? null;
const cx = (...p: Array<string | false | undefined>) => p.filter(Boolean).join(' ');

/** The frame a contained dialog opens in, read after mount so a dialog that starts open lands inside it. */
function useContainer(container: Container) {
  const [el, setEl] = useState<HTMLElement | null>(() => resolve(container));
  useEffect(() => setEl(resolve(container)));
  return { contained: container != null, el };
}

/** A small pulse when an outside press is ignored: the dialog wants an answer. */
/** A CSS time in ms. Production CSS may write 440ms as .44s, so read the unit. */
function toMs(v: string, fallback: number) {
  const n = parseFloat(v);
  if (!Number.isFinite(n)) return fallback;
  const t = v.trim();
  return t.endsWith('ms') ? n : t.endsWith('s') ? n * 1000 : n;
}
function useNudge() {
  const popup = useRef<HTMLDivElement>(null);
  const anim = useRef<Animation | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.target !== e.currentTarget) return;
    window.setTimeout(() => {
      const el = popup.current;
      if (!el || !el.hasAttribute('data-open') || el.hasAttribute('data-ending-style')) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const cs = getComputedStyle(el);
      const d = toMs(cs.getPropertyValue('--un-duration-moderate'), 250);
      const k = 1 + (1 - (parseFloat(cs.getPropertyValue('--un-press-scale')) || 0.97)) / 2;
      anim.current?.cancel();
      anim.current = el.animate([{ scale: '1' }, { scale: String(k) }, { scale: '1' }], { duration: d * 1.4, easing: cs.getPropertyValue('--un-ease-out').trim() || 'ease-out' });
    }, 0);
  };
  return { popup, onPointerDown };
}

export const Dialog = BaseDialog.Root;
export const DialogClose = BaseDialog.Close;
export const DialogTrigger = BaseDialog.Trigger;

export interface DialogContentProps {
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  /** sm 400, md 520, lg 720. */
  size?: 'sm' | 'md' | 'lg';
  closeLabel?: string;
  /** Opens inside this positioned element (an app frame) instead of the whole window. */
  container?: Container;
}

/** Title and actions stay put; the body scrolls when it is taller than the room. Under 520px: a sheet. */
export function DialogContent({ title, description, children, footer, size = 'md', closeLabel = 'Close', container }: DialogContentProps) {
  const { popup, onPointerDown } = useNudge();
  const { contained, el } = useContainer(container);
  if (contained && !el) return null;
  return (
    <BaseDialog.Portal container={contained ? el : undefined}>
      <BaseDialog.Backdrop className="dl-backdrop" data-contained={contained || undefined} />
      <BaseDialog.Viewport className="dl-viewport" data-contained={contained || undefined} onPointerDown={onPointerDown}>
        <BaseDialog.Popup ref={popup} className="dl" data-size={size}>
          <BaseDialog.Close className="dl-close" aria-label={closeLabel}><Icon name="close" /></BaseDialog.Close>
          <BaseDialog.Title className="dl-title">{title}</BaseDialog.Title>
          {description ? <BaseDialog.Description className="dl-desc">{description}</BaseDialog.Description> : null}
          {children ? <DialogBody>{children}</DialogBody> : null}
          {footer ? <div className="dl-foot">{footer}</div> : null}
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );
}

/** Scrolls on its own; a hairline shows at each edge that has more. */
function DialogBody({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const more = el.scrollHeight - el.clientHeight > 1;
      el.toggleAttribute('data-scrollable', more);
      el.toggleAttribute('data-more-start', more && el.scrollTop > 1);
      el.toggleAttribute('data-more-end', more && el.scrollTop + el.clientHeight < el.scrollHeight - 1);
      el.tabIndex = more ? 0 : -1;
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => { el.removeEventListener('scroll', update); ro.disconnect(); };
  }, []);
  return <div ref={ref} className="dl-body">{children}</div>;
}

export function Button({ variant = 'secondary', busy, className, children, ...rest }: React.ComponentProps<'button'> & { variant?: 'primary' | 'secondary' | 'danger'; busy?: boolean }) {
  return (
    <button type="button" {...rest} onClick={busy ? (e) => e.preventDefault() : rest.onClick} className={cx('dl-btn', className)} data-variant={variant} data-busy={busy || undefined} aria-busy={busy || undefined} disabled={rest.disabled}>
      <span className="dl-btn-label">{children}</span>
      {busy ? <span className="dl-spinner" aria-hidden="true" /> : null}
    </button>
  );
}

export function Field({ label, hint, ...rest }: React.ComponentProps<'input'> & { label: ReactNode; hint?: ReactNode }) {
  const id = useId();
  return (
    <div className="dl-field">
      <label className="dl-label" htmlFor={id}>{label}</label>
      <input {...rest} id={id} className="dl-input" aria-describedby={hint ? `${id}-hint` : undefined} />
      {hint ? <p id={`${id}-hint`} className="dl-hint">{hint}</p> : null}
    </div>
  );
}

export interface AlertDialogProps {
  trigger?: ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  cancelLabel?: ReactNode;
  confirmLabel: ReactNode;
  danger?: boolean;
  /** A promise keeps it open with a busy confirm until it settles; a rejection keeps it open. */
  onConfirm?: () => void | Promise<unknown>;
  container?: Container;
}

/** Starts on the safe button; an outside press never closes it; Escape cancels unless busy. */
export function AlertDialog({ trigger, open: openProp, defaultOpen = false, onOpenChange, title, description, children, cancelLabel = 'Cancel', confirmLabel, danger, onConfirm, container }: AlertDialogProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const [busy, setBusy] = useState(false);
  const foot = useRef<HTMLDivElement>(null);
  const { popup, onPointerDown } = useNudge();
  const { contained, el } = useContainer(container);
  const setOpen = (next: boolean) => {
    if (!next && busy) return;
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const confirm = async () => {
    const r = onConfirm?.();
    if (r && typeof (r as Promise<unknown>).then === 'function') {
      setBusy(true);
      try { await r; setBusy(false); if (openProp === undefined) setInner(false); onOpenChange?.(false); } catch { setBusy(false); }
      return;
    }
    setOpen(false);
  };
  return (
    <BaseAlert.Root open={open} onOpenChange={setOpen}>
      {trigger ? <BaseAlert.Trigger render={trigger} /> : null}
      {contained && !el ? null : (
        <BaseAlert.Portal container={contained ? el : undefined}>
          <BaseAlert.Backdrop className="dl-backdrop" data-contained={contained || undefined} />
          <BaseAlert.Viewport className="dl-viewport" data-contained={contained || undefined} onPointerDown={onPointerDown}>
            <BaseAlert.Popup ref={popup} className="dl" data-size="sm" initialFocus={() => foot.current?.querySelector<HTMLElement>('button') ?? true}>
              <BaseAlert.Title className="dl-title" data-alert="">{title}</BaseAlert.Title>
              {description ? <BaseAlert.Description className="dl-desc">{description}</BaseAlert.Description> : null}
              {children}
              <div ref={foot} className="dl-foot">
                <Button onClick={() => setOpen(false)} disabled={busy}>{cancelLabel}</Button>
                <Button variant={danger ? 'danger' : 'primary'} busy={busy} onClick={confirm}>{confirmLabel}</Button>
              </div>
            </BaseAlert.Popup>
          </BaseAlert.Viewport>
        </BaseAlert.Portal>
      )}
    </BaseAlert.Root>
  );
}
