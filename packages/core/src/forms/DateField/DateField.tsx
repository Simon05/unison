import { Field } from "@base-ui/react/field";
import { Popover } from "@base-ui/react/popover";
import { Icon } from "@unison/icons";
import { ArrowLeft01Icon, ArrowRight01Icon, Calendar03Icon } from "@hugeicons/core-free-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Button, IconButton } from "../../Button/Button";
import { formatDate, formatNumber, useLocale, useWords } from "../../locale/locale";
import { cx } from "../../shared/cx";
import { FieldFooter, focusInput, RequiredMark, type FieldSize } from "../shared/FieldParts";
import "../shared/Control.css";
import "../shared/Options.css";
import "./DateField.css";

export type WeekStart = 0 | 1 | 6;

export interface DateFieldProps {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  size?: FieldSize;
  /** A calendar day as "YYYY-MM-DD", or "" for none. */
  value?: string;
  defaultValue?: string;
  /** Called with "YYYY-MM-DD", or "" when cleared. */
  onValueChange?: (value: string) => void;
  /** Earliest choosable day, "YYYY-MM-DD". */
  min?: string;
  /** Latest choosable day, "YYYY-MM-DD". */
  max?: string;
  /** First day of the week: 0 Sunday, 1 Monday, 6 Saturday. Defaults to Sunday in Arabic and for "en-US", Monday otherwise. */
  weekStartsOn?: WeekStart;
  placeholder?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
}

const pad = (n: number) => String(n).padStart(2, "0");
const fromIso = (s: string) => new Date(`${s}T00:00:00Z`);
const toIso = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const isIso = (s: string | undefined): s is string => Boolean(s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(fromIso(s).getTime()));
const addDays = (s: string, n: number) => { const d = fromIso(s); d.setUTCDate(d.getUTCDate() + n); return toIso(d); };
const addMonths = (s: string, n: number) => {
  const d = fromIso(s);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return toIso(d);
};
const todayIso = () => { const n = new Date(); return `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())}`; };

interface CalendarProps {
  value: string;
  min?: string;
  max?: string;
  weekStart: WeekStart;
  onSelect: (iso: string) => void;
}

function Calendar({ value, min, max, weekStart, onSelect }: CalendarProps) {
  const w = useWords();
  const { lang, locale } = useLocale();
  const gridRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(true);
  const today = todayIso();
  const clamp = (s: string) => (min && s < min ? min : max && s > max ? max : s);
  const [focus, setFocus] = useState(() => clamp(isIso(value) ? value : today));

  useEffect(() => {
    if (!moveFocus.current) return;
    gridRef.current?.querySelector<HTMLElement>(`[data-date="${focus}"]`)?.focus();
  }, [focus]);

  const first = fromIso(`${focus.slice(0, 7)}-01`);
  const daysInMonth = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const offset = (first.getUTCDay() - weekStart + 7) % 7;
  const rows = Math.ceil((offset + daysInMonth) / 7);
  const title = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(first);
  const weekdays = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.UTC(2023, 0, 1 + ((weekStart + i) % 7)));
    return {
      short: new Intl.DateTimeFormat(locale, { weekday: lang === "ar" ? "narrow" : "short", timeZone: "UTC" }).format(d),
      long: new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(d),
    };
  }), [locale, lang, weekStart]);

  const monthStart = toIso(first);
  const monthEnd = addDays(addMonths(monthStart, 1), -1);
  const canPrev = !min || min < monthStart;
  const canNext = !max || max > monthEnd;
  const go = (next: string, andFocus: boolean) => { moveFocus.current = andFocus; setFocus(clamp(next)); };

  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    const rtl = e.currentTarget.closest("[dir]")?.getAttribute("dir") === "rtl" || getComputedStyle(e.currentTarget).direction === "rtl";
    const dx = rtl ? -1 : 1;
    const cur = fromIso(focus);
    const dayCol = (cur.getUTCDay() - weekStart + 7) % 7;
    const next: Record<string, string> = {
      ArrowRight: addDays(focus, dx), ArrowLeft: addDays(focus, -dx), ArrowDown: addDays(focus, 7), ArrowUp: addDays(focus, -7),
      Home: addDays(focus, -dayCol), End: addDays(focus, 6 - dayCol),
      PageDown: addMonths(focus, e.shiftKey ? 12 : 1), PageUp: addMonths(focus, e.shiftKey ? -12 : -1),
    };
    if (next[e.key]) { e.preventDefault(); go(next[e.key], true); }
  };

  const cells: ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    const row: ReactNode[] = [];
    for (let c = 0; c < 7; c++) {
      const day = r * 7 + c - offset + 1;
      if (day < 1 || day > daysInMonth) { row.push(<div key={c} role="gridcell" className="un-calendar__cell" />); continue; }
      const iso = `${monthStart.slice(0, 8)}${pad(day)}`;
      const off = Boolean((min && iso < min) || (max && iso > max));
      row.push(
        <div key={c} role="gridcell" className="un-calendar__cell" aria-selected={iso === value}>
          <button
            type="button"
            className="un-calendar__day"
            data-date={iso}
            data-selected={iso === value ? "" : undefined}
            data-today={iso === today ? "" : undefined}
            disabled={off}
            tabIndex={iso === focus ? 0 : -1}
            aria-label={formatDate(iso, locale, "long")}
            aria-current={iso === today ? "date" : undefined}
            onClick={() => onSelect(iso)}
            onKeyDown={onKey}
            onFocus={() => { moveFocus.current = true; if (iso !== focus) setFocus(iso); }}
          >
            {formatNumber(day, locale, { useGrouping: false })}
          </button>
        </div>,
      );
    }
    cells.push(<div key={r} role="row" className="un-calendar__row">{row}</div>);
  }

  return (
    <div className="un-calendar">
      <div className="un-calendar__head">
        <IconButton size="sm" label={w.previous} disabled={!canPrev} icon={<Icon icon={ArrowLeft01Icon} size="sm" mirrorInRtl />} onClick={() => go(addMonths(focus, -1), false)} />
        <span className="un-calendar__title" aria-live="polite">{title}</span>
        <IconButton size="sm" label={w.next} disabled={!canNext} icon={<Icon icon={ArrowRight01Icon} size="sm" mirrorInRtl />} onClick={() => go(addMonths(focus, 1), false)} />
      </div>
      <div role="grid" aria-label={title} ref={gridRef} className="un-calendar__grid">
        <div role="row" className="un-calendar__row">
          {weekdays.map((d) => <div key={d.long} role="columnheader" className="un-calendar__weekday" aria-label={d.long}>{d.short}</div>)}
        </div>
        {cells}
      </div>
    </div>
  );
}

/** Arabic digits to 0-9, and no invisible direction marks. */
const digits = (t: string) => t.replace(/[\u200e\u200f\u061c]/g, "").replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 0x660));
const normalize = (t: string) => digits(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f.,،]/g, "").trim();
let monthNames: Array<Set<string>> | null = null;
const months = () => {
  if (monthNames) return monthNames;
  monthNames = Array.from({ length: 12 }, (_, m) => {
    const set = new Set<string>();
    for (const tag of ["en-GB", "en-US", "ar-EG", "ar-DZ"]) {
      for (const style of ["long", "short"] as const) set.add(normalize(new Intl.DateTimeFormat(tag, { month: style, timeZone: "UTC" }).format(new Date(Date.UTC(2023, m, 15)))));
    }
    return set;
  });
  return monthNames;
};
const monthFromWord = (word: string) => {
  const w = normalize(word);
  if (w.length < 3) return -1;
  return months().findIndex((set) => [...set].some((n) => n === w || (w.length >= 3 && n.startsWith(w))));
};
const build = (y: number, m: number, d: number) => {
  const date = new Date(Date.UTC(y, m, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m && date.getUTCDate() === d ? toIso(date) : null;
};
/** Does this place write the month before the day, as in "11/15/2026"? */
const monthFirst = (locale: string) => {
  const order = new Intl.DateTimeFormat(locale, { day: "numeric", month: "numeric", year: "numeric" }).formatToParts(new Date()).map((p) => p.type);
  return order.indexOf("month") < order.indexOf("day");
};
/** Reads "15/11/2026", "15-11-26", "15.11.2026", "15 Nov 2026", "Nov 15, 2026", "2026-11-15". The order of day and month follows the locale. Returns "YYYY-MM-DD" or null. */
export function parseDateText(input: string, locale = "en-GB"): string | null {
  const t = normalize(input).replace(/\s+/g, " ");
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t);
  if (m) return build(+m[1], +m[2] - 1, +m[3]);
  m = /^(\d{1,2})[/.\-\s](\d{1,2})[/.\-\s](\d{2}|\d{4})$/.exec(digits(input).trim());
  if (m) {
    const [day, month] = monthFirst(locale) ? [m[2], m[1]] : [m[1], m[2]];
    return build(m[3].length === 2 ? 2000 + +m[3] : +m[3], +month - 1, +day);
  }
  m = /^(\d{1,2})[\s\-/]+(\S+?)[\s\-/]+(\d{2}|\d{4})$/.exec(t);
  if (m) {
    const mo = monthFromWord(m[2]);
    if (mo >= 0) return build(m[3].length === 2 ? 2000 + +m[3] : +m[3], mo, +m[1]);
  }
  m = /^(\S+?)[\s\-/]+(\d{1,2})[\s\-/]+(\d{4})$/.exec(t);
  if (m) {
    const mo = monthFromWord(m[1]);
    if (mo >= 0) return build(+m[3], mo, +m[2]);
  }
  return null;
}
/** How the date looks while someone types it. */
const editable = (iso: string, locale: string) => { const [y, mo, d] = iso.split("-"); return monthFirst(locale) ? `${mo}/${d}/${y}` : `${d}/${mo}/${y}`; };

/** A date that people can type or pick from a small calendar. The value is always "YYYY-MM-DD". */
export function DateField({
  label, hint, error, size = "md", value, defaultValue = "", onValueChange, min, max, weekStartsOn, placeholder, name, required, disabled, readOnly, className,
}: DateFieldProps) {
  const { lang, locale } = useLocale();
  const w = useWords();
  const [inner, setInner] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);
  const [local, setLocal] = useState<string | null>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const current = value ?? inner;
  const shownError = error ?? local;
  const invalid = Boolean(shownError);
  const weekStart: WeekStart = weekStartsOn ?? (lang === "ar" || locale.endsWith("-US") ? 0 : 1);
  const commit = (v: string) => { setInner(v); setTyped(null); setLocal(null); onValueChange?.(v); };
  const set = (v: string) => { commit(v); setOpen(false); };
  const todayOk = (!min || todayIso() >= min) && (!max || todayIso() <= max);
  const text = typed ?? (isIso(current) ? (focused ? editable(current, locale) : formatDate(current, locale, "long")) : "");

  const finish = () => {
    if (typed === null) return;
    if (!typed.trim()) { commit(""); return; }
    const iso = parseDateText(typed, locale);
    if (!iso) { setLocal(`${w.dateInvalid} ${editable("2026-11-15", locale)}.`); return; }
    if ((min && iso < min) || (max && iso > max)) { setLocal(w.dateRange); return; }
    commit(iso);
  };

  return (
    <Field.Root className={cx("un-field", "un-date", className)} invalid={invalid || undefined} disabled={disabled}>
      <Field.Label className="un-field__label">
        {label}
        {required ? <RequiredMark /> : null}
      </Field.Label>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <div
          ref={shellRef}
          className="un-control un-date__shell"
          data-size={size}
          data-invalid={invalid ? "" : undefined}
          data-disabled={disabled ? "" : undefined}
          data-readonly={readOnly ? "" : undefined}
          onPointerDown={focusInput}
        >
          <Field.Control
            className="un-control__input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            dir="auto"
            placeholder={placeholder}
            value={text}
            readOnly={readOnly}
            required={required}
            onFocus={() => setFocused(true)}
            onBlur={() => { setFocused(false); finish(); }}
            onChange={(e) => setTyped(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" && !readOnly) { e.preventDefault(); setOpen(true); }
              if (e.key === "Enter") finish();
            }}
          />
          <Popover.Trigger className="un-date__button" disabled={disabled || readOnly} aria-label={w.openCalendar}>
            <Icon icon={Calendar03Icon} size="sm" />
          </Popover.Trigger>
        </div>
        <Popover.Portal>
          <Popover.Positioner className="un-popup-positioner" anchor={shellRef} sideOffset={4} align="start" collisionPadding={8}>
            <Popover.Popup className="un-popup un-date__popup" aria-label={typeof label === "string" ? label : undefined} initialFocus={false}>
              <Calendar value={current} min={min} max={max} weekStart={weekStart} onSelect={set} />
              <div className="un-date__footer">
                <Button variant="ghost" size="sm" disabled={!todayOk} onClick={() => set(todayIso())}>{w.today}</Button>
                {isIso(current) && !required ? <Button variant="ghost" size="sm" onClick={() => set("")}>{w.clear}</Button> : null}
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
      {name ? <input type="hidden" name={name} value={current} /> : null}
      <FieldFooter hint={hint} error={shownError} />
    </Field.Root>
  );
}
