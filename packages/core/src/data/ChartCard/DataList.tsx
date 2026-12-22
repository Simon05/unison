import type { ReactNode } from "react";
import "../../shared/srOnly.css";
import "./ChartCard.css";

export interface DataListRow {
  id: string;
  label: ReactNode;
  /** One to three values, already formatted. They line up at the end, in even figures. */
  values: ReadonlyArray<ReactNode>;
}

export interface DataListProps {
  rows: ReadonlyArray<DataListRow>;
  /** Column names. Shown when given; otherwise only for screen readers when `caption` is set. */
  columns?: ReadonlyArray<string>;
  /** What the list is, for screen readers. */
  caption?: string;
  className?: string;
}

/** Label and value rows under a chart (top cities, teams), as a real table with numbers aligned at the end. */
export function DataList({ rows, columns, caption, className }: DataListProps) {
  const cols = Math.max(1, ...rows.map((r) => r.values.length));
  return (
    <table className={["un-data-list", className ?? ""].filter(Boolean).join(" ")} data-cols={Math.min(3, cols)}>
      {caption && <caption className="un-sr-only">{caption}</caption>}
      {columns && (
        <thead>
          <tr>{columns.map((c, i) => <th key={i} scope="col">{c}</th>)}</tr>
        </thead>
      )}
      <tbody>
        {rows.map((r) => (
          <tr key={r.id}>
            <th scope="row">{r.label}</th>
            {r.values.slice(0, 3).map((v, i) => <td key={i}>{v}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
