import type { ReactNode } from "react";
import { Skeleton } from "../Skeleton/Skeleton";
import "./Table.css";

export interface TableColumn<Row> {
  /** Unique key; also the default field read from the row. */
  key: string;
  header: ReactNode;
  /** Right-aligned (end-aligned) with tabular numerals. */
  numeric?: boolean;
  /** Custom cell renderer. Defaults to `row[key]`. */
  render?: (row: Row) => ReactNode;
  /** Mark the column as the row header (renders `<th scope="row">`). */
  rowHeader?: boolean;
  /** Clip long text to one line with an ellipsis. String content also gets a `title` tooltip. */
  truncate?: boolean;
}

export interface TableProps<Row> extends Omit<React.ComponentPropsWithoutRef<"table">, "children"> {
  columns: TableColumn<Row>[];
  rows: Row[];
  getRowId: (row: Row) => string;
  /** Visible caption, also the accessible name. */
  caption?: ReactNode;
  striped?: boolean;
  hoverable?: boolean;
  /** Header stays visible while the body scrolls inside `maxHeight`. */
  stickyHeader?: boolean;
  /** CSS length for the scroll area when `stickyHeader` is set. */
  maxHeight?: string;
  /** Shown in place of the body when `rows` is empty (e.g. an `<EmptyState />`). */
  empty?: ReactNode;
  /** Replaces the body with skeleton rows and sets `aria-busy`. Headers stay visible. */
  loading?: boolean;
  /** Number of skeleton rows while `loading`. Default 5. */
  loadingRows?: number;
  /** Shown in place of the body when set (e.g. an `<ErrorState />` with a retry action). Wins over `loading` and `empty`. */
  error?: ReactNode;
  /** Makes rows clickable: focusable, Enter or Space activates, hover and focus ring shown. */
  onRowClick?: (row: Row) => void;
}

export function Table<Row>({
  columns, rows, getRowId, caption, striped = false, hoverable = false, stickyHeader = false, maxHeight, empty, loading = false, loadingRows = 5, error, onRowClick, className, ...rest
}: TableProps<Row>) {
  const showError = Boolean(error);
  const showLoading = !showError && loading;
  const showEmpty = !showError && !loading && rows.length === 0 && Boolean(empty);
  const message = showError ? error : showEmpty ? empty : null;
  const cell = (c: TableColumn<Row>, content: ReactNode) =>
    c.truncate ? (
      <span className="un-table__truncate" title={typeof content === "string" || typeof content === "number" ? String(content) : undefined}>{content}</span>
    ) : content;
  return (
    <div
      className="un-table-wrap"
      data-sticky={stickyHeader ? "" : undefined}
      style={maxHeight ? ({ "--_max-h": maxHeight } as React.CSSProperties) : undefined}
      // Scrollable region must be keyboard reachable.
      tabIndex={0}
      role="region"
      aria-label={typeof caption === "string" ? caption : undefined}
    >
      <table
        {...rest}
        className={["un-table", className ?? ""].filter(Boolean).join(" ")}
        data-striped={striped ? "" : undefined}
        data-hoverable={hoverable || onRowClick ? "" : undefined}
        aria-busy={showLoading || undefined}
      >
        {caption ? <caption className="un-table__caption">{caption}</caption> : null}
        <thead className="un-table__head">
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className="un-table__th" data-numeric={c.numeric ? "" : undefined}>{c.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {showLoading
            ? Array.from({ length: loadingRows }, (_, i) => (
                <tr key={`sk-${i}`} className="un-table__row" aria-hidden="true">
                  {columns.map((c) => (
                    <td key={c.key} className="un-table__td" data-numeric={c.numeric ? "" : undefined}><Skeleton width={i % 2 ? "60%" : "80%"} /></td>
                  ))}
                </tr>
              ))
            : null}
          {message ? (
            <tr className="un-table__message-row">
              <td colSpan={columns.length} className="un-table__message">{message}</td>
            </tr>
          ) : null}
          {!showError && !showLoading
            ? rows.map((row) => (
                <tr
                  key={getRowId(row)}
                  className="un-table__row"
                  data-clickable={onRowClick ? "" : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  onKeyDown={
                    onRowClick
                      ? (e) => {
                          if (e.target !== e.currentTarget) return;
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            onRowClick(row);
                          }
                        }
                      : undefined
                  }
                >
                  {columns.map((c) => {
                    const content = cell(c, c.render ? c.render(row) : (row as Record<string, ReactNode>)[c.key]);
                    return c.rowHeader ? (
                      <th key={c.key} scope="row" className="un-table__td un-table__td--header" data-numeric={c.numeric ? "" : undefined} data-truncate={c.truncate ? "" : undefined}>{content}</th>
                    ) : (
                      <td key={c.key} className="un-table__td" data-numeric={c.numeric ? "" : undefined} data-truncate={c.truncate ? "" : undefined}>{content}</td>
                    );
                  })}
                </tr>
              ))
            : null}
        </tbody>
      </table>
    </div>
  );
}
