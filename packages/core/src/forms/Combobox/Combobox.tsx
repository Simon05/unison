import { Combobox as Base } from "@base-ui/react/combobox";
import { Field } from "@base-ui/react/field";
import { Icon } from "@unison/icons";
import { ArrowDown01Icon, Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useId, useMemo } from "react";
import type { ReactNode } from "react";
import { useWords } from "../../locale/locale";
import { cx } from "../../shared/cx";
import { FieldFooter, RequiredMark, type FieldSize } from "../shared/FieldParts";
import "../shared/Control.css";
import "../shared/Options.css";
import "./Combobox.css";

export interface ComboboxOption {
  value: string;
  /** Text shown, searched and read aloud. */
  label: string;
  description?: ReactNode;
  group?: string;
  disabled?: boolean;
}

interface BaseProps {
  label: ReactNode;
  options: ReadonlyArray<ComboboxOption>;
  hint?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  size?: FieldSize;
  /** Shown when the typed text matches nothing. Defaults to the built-in "no results". */
  emptyMessage?: ReactNode;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
  /** Overrides the built-in chip remove name; receives the option label. */
  removeLabel?: (label: string) => string;
}
export interface ComboboxSingleProps extends BaseProps {
  multiple?: false;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
}
export interface ComboboxMultipleProps extends BaseProps {
  /** Several choices, shown as removable chips. */
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}
export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps;

type Group = { value: string; items: ComboboxOption[] };

function ItemRow({ o }: { o: ComboboxOption }) {
  return (
    <Base.Item value={o} disabled={o.disabled} className="un-option">
      <span className="un-option__body">
        <span className="un-option__label">{o.label}</span>
        {o.description ? <span className="un-option__description">{o.description}</span> : null}
      </span>
      <span className="un-option__check"><Base.ItemIndicator><Icon icon={Tick02Icon} size="sm" /></Base.ItemIndicator></span>
    </Base.Item>
  );
}

export function Combobox(props: ComboboxProps) {
  const { label, options, hint, error, placeholder, size = "md", emptyMessage, name, required, disabled, readOnly, className, removeLabel } = props;
  const w = useWords();
  const inputId = useId();
  const invalid = Boolean(error);
  const grouped = options.some((o) => o.group);
  const items = useMemo<Array<ComboboxOption | Group>>(() => {
    if (!grouped) return [...options];
    const map = new Map<string, ComboboxOption[]>();
    for (const o of options) {
      const k = o.group ?? "";
      map.set(k, [...(map.get(k) ?? []), o]);
    }
    return [...map.entries()].map(([value, its]) => ({ value, items: its }));
  }, [options, grouped]);
  const find = (v: string | null | undefined) => options.find((o) => o.value === v) ?? null;
  const multiple = props.multiple === true;

  const rootProps = {
    items,
    itemToStringLabel: (o: ComboboxOption) => o.label,
    itemToStringValue: (o: ComboboxOption) => o.value,
    isItemEqualToValue: (a: ComboboxOption, b: ComboboxOption) => a.value === b.value,
    name, required, disabled, readOnly,
  };

  const list = (
    <Base.List>
      {(item: ComboboxOption | Group) =>
        "items" in item ? (
          <Base.Group key={item.value} items={item.items} className="un-option-group">
            {item.value ? <Base.GroupLabel className="un-option-group__label">{item.value}</Base.GroupLabel> : null}
            <Base.Collection>{(o: ComboboxOption) => <ItemRow key={o.value} o={o} />}</Base.Collection>
          </Base.Group>
        ) : (
          <ItemRow key={item.value} o={item} />
        )
      }
    </Base.List>
  );

  const popup = (
    <Base.Portal>
      <Base.Positioner className="un-popup-positioner" sideOffset={4} collisionPadding={8}>
        <Base.Popup className="un-popup">
          <Base.Empty className="un-popup__empty">{emptyMessage ?? w.none}</Base.Empty>
          {list}
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );

  const shellState = {
    "data-size": size,
    "data-invalid": invalid ? "" : undefined,
    "data-disabled": disabled ? "" : undefined,
    "data-readonly": readOnly ? "" : undefined,
  } as const;

  const trigger = (
    <Base.Trigger className="un-combobox__trigger" aria-label={w.showOptions} disabled={disabled}>
      <Icon icon={ArrowDown01Icon} size="sm" />
    </Base.Trigger>
  );

  const labelNode = (
    <Field.Label className="un-field__label" htmlFor={inputId}>
      {label}
      {required ? <RequiredMark /> : null}
    </Field.Label>
  );

  return (
    <Field.Root className={cx("un-field", "un-combobox", className)} name={name} invalid={invalid || undefined} disabled={disabled}>
      {labelNode}
      {multiple ? (
        <Base.Root
          {...rootProps}
          multiple
          value={(props.value as string[] | undefined)?.map(find).filter((o): o is ComboboxOption => o !== null)}
          defaultValue={(props.defaultValue as string[] | undefined)?.map(find).filter((o): o is ComboboxOption => o !== null)}
          onValueChange={(v: ComboboxOption[]) => (props as ComboboxMultipleProps).onValueChange?.(v.map((o) => o.value))}
        >
          <Base.InputGroup className="un-control un-combobox__group" data-multiline="" {...shellState}>
            <Base.Value>
              {(selected: ComboboxOption[]) => (
                <Base.Chips className="un-combobox__chips">
                  {selected.map((o) => (
                    <Base.Chip key={o.value} className="un-combobox__chip" aria-label={o.label}>
                      <span className="un-combobox__chip-text">{o.label}</span>
                      <Base.ChipRemove className="un-combobox__chip-remove" aria-label={removeLabel ? removeLabel(o.label) : `${w.remove} ${o.label}`}>
                        <Icon icon={Cancel01Icon} size="sm" />
                      </Base.ChipRemove>
                    </Base.Chip>
                  ))}
                  <Base.Input id={inputId} className="un-control__input un-combobox__input" placeholder={selected.length ? undefined : placeholder} />
                </Base.Chips>
              )}
            </Base.Value>
            {trigger}
          </Base.InputGroup>
          {popup}
        </Base.Root>
      ) : (
        <Base.Root
          {...rootProps}
          value={props.value === undefined ? undefined : find(props.value)}
          defaultValue={props.defaultValue === undefined ? undefined : find(props.defaultValue)}
          onValueChange={(v: ComboboxOption | null) => (props as ComboboxSingleProps).onValueChange?.(v ? v.value : null)}
        >
          <Base.InputGroup className="un-control un-combobox__group" {...shellState}>
            <Base.Input id={inputId} className="un-control__input un-combobox__input" placeholder={placeholder} />
            {trigger}
          </Base.InputGroup>
          {popup}
        </Base.Root>
      )}
      <FieldFooter hint={hint} error={error} />
    </Field.Root>
  );
}
