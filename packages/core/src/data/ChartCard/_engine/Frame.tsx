import { forwardRef, type ReactNode } from "react";
import { Icon } from "@unison/icons";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { Button } from "../../../Button/Button";
import { useWords } from "../../../locale/locale";
import type { ChartHeight, ChartMessages, ChartState } from "./types";
import "../../../shared/srOnly.css";
import "../Charts.css";

interface FrameProps {
  kind: string;
  state: ChartState;
  height: ChartHeight;
  messages: ChartMessages;
  onRetry?: () => void;
  className?: string;
  /** Rough shape of the loading placeholder: bars standing up, or rows lying down. */
  skeleton?: "columns" | "rows";
  /** The hidden table, rendered when there is data. */
  table?: ReactNode;
  children?: ReactNode;
}

/**
 * The plot box every chart sits in. It has a fixed height from `chart.height.*` in every state (loading, empty,
 * error, refreshing), so a card never grows or shrinks when the numbers land.
 */
export const ChartFrame = forwardRef<HTMLDivElement, FrameProps>(function ChartFrame(
  { kind, state, height, messages, onRetry, className, skeleton = "columns", table, children },
  ref,
) {
  const words = useWords();
  const live = state === "data" || state === "refreshing";
  return (
    <div className={["un-chart", className ?? ""].filter(Boolean).join(" ")} data-kind={kind} data-state={state}>
      <div className="un-chart__plot" data-height={height} ref={ref} aria-busy={state === "loading" || state === "refreshing" || undefined}>
        {state === "loading" && (
          <>
            <div className="un-chart__skeleton" data-shape={skeleton} aria-hidden="true">
              {Array.from({ length: skeleton === "rows" ? 6 : 9 }, (_, i) => (
                <span key={i} style={{ ["--s" as string]: `${32 + ((i * 37) % 58)}%` }} />
              ))}
            </div>
            <span className="un-sr-only" role="status">{messages.loading ?? words.loading}</span>
          </>
        )}
        {(state === "empty" || state === "error") && (
          <div className="un-chart__message" role={state === "error" ? "alert" : undefined}>
            {state === "error" && <Icon icon={Alert02Icon} size="md" />}
            <p>{state === "error" ? messages.error ?? words.chartError : messages.empty ?? words.chartEmpty}</p>
            {state === "error" && onRetry && <Button variant="secondary" size="sm" onClick={onRetry}>{messages.retry ?? words.retry}</Button>}
          </div>
        )}
        {live && children}
        {state === "refreshing" && <span className="un-sr-only" role="status">{messages.loading ?? words.loading}</span>}
      </div>
      {live && table}
    </div>
  );
});
