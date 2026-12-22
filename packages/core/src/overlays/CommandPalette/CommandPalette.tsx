import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { Icon } from "@unison/icons";
import { Clock01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Kbd } from "../../data/Kbd/Kbd";
import { Spinner } from "../../data/Spinner/Spinner";
import { useWords } from "../../locale/locale";
import { cx } from "../../shared/cx";
import "../overlay.css";
import "./CommandPalette.css";

export interface CommandItem {
  id: string;
  label: string;
  /** Quieter second line: type, number, date. */
  description?: string;
  /** An `<Icon size="sm" />`. */
  icon?: ReactNode;
  /** Keyboard hint at the end, e.g. "⌘⇧P". Display only. */
  shortcut?: string;
}
export interface CommandGroup {
  id: string;
  /** Heading shown above the items. */
  heading: string;
  items: CommandItem[];
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Results to show, already filtered and grouped by the app. */
  groups: CommandGroup[];
  /** Called with the chosen item. The palette closes itself afterwards. */
  onSelect: (item: CommandItem) => void;
  /** Called on every keystroke. Fetch or filter, then pass new `groups`. */
  onQueryChange?: (query: string) => void;
  /** Past searches, shown while the field is empty. */
  recent?: string[];
  onClearRecent?: () => void;
  /** Results are on their way. */
  loading?: boolean;
  placeholder?: string;
  /** Text in the field when it opens. Use it to restore a search. */
  defaultQuery?: string;
  /** Accessible name of the dialog. Defaults to the placeholder. */
  label?: string;
  className?: string;
}

/** Wraps the part of `text` that matches `query` in a `<mark>`. */
function highlight(text: string, query: string): ReactNode {
  const q = query.trim();
  if (!q) return text;
  const i = text.toLocaleLowerCase().indexOf(q.toLocaleLowerCase());
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark className="un-command__mark">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

/** Search everything from the keyboard. The app filters and groups the results; the palette shows them and moves through them. */
export function CommandPalette({ open, onOpenChange, groups, onSelect, onQueryChange, recent, onClearRecent, loading = false, placeholder, defaultQuery = "", label, className }: CommandPaletteProps) {
  const w = useWords();
  const uid = useId();
  const [query, setQuery] = useState(defaultQuery);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const showRecent = query.trim() === "" && !!recent?.length;
  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const count = showRecent ? recent!.length : flat.length;

  useEffect(() => { if (!open) { setQuery(defaultQuery); setActive(0); } }, [open, defaultQuery]);
  useEffect(() => { setActive(0); }, [groups, showRecent]);
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-active]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const change = (v: string) => { setQuery(v); onQueryChange?.(v); };
  const choose = (index: number) => {
    if (showRecent) { change(recent![index]); return; }
    const item = flat[index];
    if (!item) return;
    onSelect(item);
    onOpenChange(false);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (count ? (a + 1) % count : 0)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (count ? (a - 1 + count) % count : 0)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(Math.max(0, count - 1)); }
    else if (e.key === "Enter" && count) { e.preventDefault(); choose(active); }
  };

  const text = placeholder ?? w.searchPlaceholder;
  const optionId = (i: number) => `${uid}-opt-${i}`;
  let index = -1;

  return (
    <BaseDialog.Root open={open} onOpenChange={(o) => onOpenChange(o)}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="un-backdrop un-layer-modal" />
        <BaseDialog.Viewport className="un-command__viewport un-layer-modal">
          <BaseDialog.Popup className={cx("un-command", "un-overlay-surface", className)} aria-label={label ?? text}>
            <div className="un-command__field">
              <span className="un-command__search-icon" aria-hidden="true"><Icon icon={Search01Icon} size="md" /></span>
              <input
                className="un-command__input"
                role="combobox"
                aria-expanded="true"
                aria-controls={`${uid}-list`}
                aria-activedescendant={count ? optionId(active) : undefined}
                aria-autocomplete="list"
                autoComplete="off"
                spellCheck={false}
                dir={query ? "auto" : undefined}
                placeholder={text}
                aria-label={text}
                value={query}
                onChange={(e) => change(e.target.value)}
                onKeyDown={onKeyDown}
              />
              {loading ? <Spinner size="sm" /> : null}
            </div>

            <div className="un-command__list" id={`${uid}-list`} role="listbox" aria-label={w.results} aria-busy={loading || undefined} ref={listRef}>
              {showRecent ? (
                <div role="group" aria-label={w.recent}>
                  <div className="un-command__heading">
                    <span>{w.recent}</span>
                    {onClearRecent ? <button type="button" className="un-command__clear" onClick={onClearRecent}>{w.clearRecent}</button> : null}
                  </div>
                  {recent!.map((r) => {
                    index += 1;
                    const i = index;
                    return (
                      <div key={r} id={optionId(i)} role="option" aria-selected={i === active} data-active={i === active ? "" : undefined} className="un-command__item" onMouseMove={() => setActive(i)} onClick={() => choose(i)}>
                        <span className="un-command__icon" aria-hidden="true"><Icon icon={Clock01Icon} size="sm" /></span>
                        <span className="un-command__label" dir="auto">{r}</span>
                      </div>
                    );
                  })}
                </div>
              ) : loading && flat.length === 0 ? (
                <div className="un-command__skeleton" aria-hidden="true"><span /><span /><span /></div>
              ) : flat.length === 0 ? (
                query.trim() ? <p className="un-command__empty">{w.noneFor} “{query.trim()}”</p> : null
              ) : (
                groups.filter((g) => g.items.length).map((g) => (
                  <div key={g.id} role="group" aria-label={g.heading}>
                    <div className="un-command__heading"><span>{g.heading}</span></div>
                    {g.items.map((item) => {
                      index += 1;
                      const i = index;
                      return (
                        <div key={item.id} id={optionId(i)} role="option" aria-selected={i === active} data-active={i === active ? "" : undefined} className="un-command__item" onMouseMove={() => setActive(i)} onClick={() => choose(i)}>
                          {item.icon ? <span className="un-command__icon" aria-hidden="true">{item.icon}</span> : null}
                          <span className="un-command__label" dir="auto">
                            <span className="un-command__title">{highlight(item.label, query)}</span>
                            {item.description ? <span className="un-command__description">{item.description}</span> : null}
                          </span>
                          {item.shortcut ? <Kbd className="un-command__shortcut">{item.shortcut}</Kbd> : null}
                        </div>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="un-command__footer" aria-hidden="true">
              <span><Kbd>↑</Kbd><Kbd>↓</Kbd> {w.navigateHint}</span>
              <span><Kbd>↵</Kbd> {w.openHint}</span>
              <span><Kbd>Esc</Kbd> {w.closeHint}</span>
            </div>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
