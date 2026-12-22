import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { Icon } from "@unison/icons";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import type { ReactNode } from "react";
import { formatNumber, useLocale } from "../../locale/locale";
import "./Accordion.css";

export interface AccordionItem {
  value: string;
  title: ReactNode;
  content: ReactNode;
  /** Leading icon. Pass an `<Icon size="sm" />`. */
  icon?: ReactNode;
  /** Count after the title, e.g. the number of selected filters. */
  count?: number | string;
  disabled?: boolean;
}

export interface AccordionProps {
  items: ReadonlyArray<AccordionItem>;
  /** `single` keeps one section open, `multiple` lets several stay open. */
  type?: "single" | "multiple";
  /** Open sections (their `value`). */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** `default` is a stacked list with lines. `filter` is the quiet heading of a filter group in a side panel. */
  variant?: "default" | "filter";
  /** Heading level of the titles, for the page outline. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

export function Accordion({ items, type = "single", value, defaultValue, onValueChange, variant = "default", headingLevel = 3, className }: AccordionProps) {
  const { locale } = useLocale();
  const Tag = `h${headingLevel}` as "h3";
  return (
    <BaseAccordion.Root
      className={["un-accordion", className ?? ""].filter(Boolean).join(" ")}
      data-variant={variant}
      multiple={type === "multiple"}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange ? (v) => onValueChange(v.map(String)) : undefined}
    >
      {items.map((i) => (
        <BaseAccordion.Item key={i.value} value={i.value} disabled={i.disabled} className="un-accordion__item">
          <BaseAccordion.Header render={<Tag />} className="un-accordion__header">
            <BaseAccordion.Trigger className="un-accordion__trigger">
              {i.icon ? <span className="un-accordion__icon" aria-hidden="true">{i.icon}</span> : null}
              <span className="un-accordion__title">{i.title}</span>
              {i.count !== undefined && i.count !== 0 ? (
                <span className="un-accordion__count">{typeof i.count === "number" ? formatNumber(i.count, locale) : i.count}</span>
              ) : null}
              <span className="un-accordion__chevron" aria-hidden="true"><Icon icon={ArrowDown01Icon} size="sm" /></span>
            </BaseAccordion.Trigger>
          </BaseAccordion.Header>
          <BaseAccordion.Panel className="un-accordion__panel">
            <div className="un-accordion__content">{i.content}</div>
          </BaseAccordion.Panel>
        </BaseAccordion.Item>
      ))}
    </BaseAccordion.Root>
  );
}
