import { Icon } from "@unison/icons";
import { Search01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { useRef, useState } from "react";
import { IconButton } from "../../Button/Button";
import { Kbd } from "../../data/Kbd/Kbd";
import { Spinner } from "../../data/Spinner/Spinner";
import { useWords } from "../../locale/locale";
import { cx } from "../../shared/cx";
import { focusInput, type FieldSize } from "../shared/FieldParts";
import "../shared/Control.css";

export interface SearchFieldProps extends Omit<React.ComponentPropsWithoutRef<"input">, "size" | "value" | "defaultValue" | "onChange" | "type" | "prefix"> {
  /** Accessible name. Defaults to the built-in word for "Search". The field has no visible label. */
  label?: string;
  size?: FieldSize;
  value?: string;
  defaultValue?: string;
  /** Called on every change, and with "" when cleared. */
  onValueChange?: (value: string) => void;
  /** Called when the person presses Enter. */
  onSearch?: (value: string) => void;
  /** Shows a spinner in place of the clear button while results load. */
  loading?: boolean;
  /** Keyboard hint shown while empty and not focused: "⌘K", "/". */
  shortcut?: string;
  disabled?: boolean;
  /** Overrides the built-in clear button name. */
  clearLabel?: string;
}

export function SearchField({
  label, size = "md", value, defaultValue = "", onValueChange, onSearch, loading, shortcut, disabled, className, clearLabel, onKeyDown, ...rest
}: SearchFieldProps) {
  const w = useWords();
  const ref = useRef<HTMLInputElement>(null);
  const [inner, setInner] = useState(defaultValue);
  const text = value ?? inner;
  const set = (v: string) => { setInner(v); onValueChange?.(v); };
  const clear = () => { set(""); ref.current?.focus(); };
  return (
    <div
      className={cx("un-control un-search", className)}
      role="search"
      data-size={size}
      data-disabled={disabled ? "" : undefined}
      onPointerDown={focusInput}
    >
      <span className="un-control__icon" aria-hidden="true"><Icon icon={Search01Icon} size="sm" /></span>
      <input
        {...rest}
        ref={ref}
        type="search"
        enterKeyHint="search"
        aria-label={label ?? w.search}
        className="un-control__input"
        value={text}
        disabled={disabled}
        onChange={(e) => set(e.currentTarget.value)}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.key === "Enter") onSearch?.(text);
          if (e.key === "Escape" && text) { e.preventDefault(); clear(); }
        }}
      />
      {loading ? <Spinner size="sm" /> : null}
      {text && !disabled && !loading ? (
        <IconButton className="un-control__action" size="xs" label={clearLabel ?? w.clear} icon={<Icon icon={Cancel01Icon} size="sm" />} onClick={clear} />
      ) : shortcut && !loading ? (
        <Kbd aria-hidden="true">{shortcut}</Kbd>
      ) : null}
    </div>
  );
}
