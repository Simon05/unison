import type { ReactNode } from "react";
import { Icon } from "@unison/icons";
import { AlertCircleIcon, InboxIcon } from "@hugeicons/core-free-icons";
import { Button } from "../../Button/Button";
import { Skeleton } from "../Skeleton/Skeleton";
import "./States.css";

export interface StateProps extends Omit<React.ComponentPropsWithoutRef<"div">, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** Replace the default icon, or pass `null` to hide it. */
  icon?: ReactNode | null;
  /** Action slot, e.g. a primary Button. */
  action?: ReactNode;
}

export interface ErrorStateProps extends StateProps {
  /** Renders a secondary "Try again" button before `action`. */
  onRetry?: () => void;
  /** Label of the retry button. Translate it. */
  retryLabel?: string;
}

interface BaseProps extends StateProps {
  kind: "empty" | "loading" | "error";
  media: ReactNode;
}

function StateBase({ kind, media, title, description, action, className, ...rest }: BaseProps) {
  return (
    <div {...rest} className={["un-state", className ?? ""].filter(Boolean).join(" ")} data-kind={kind}>
      {media ? <span className="un-state__media" aria-hidden="true">{media}</span> : null}
      <p className="un-state__title">{title}</p>
      {description ? <p className="un-state__description">{description}</p> : null}
      {action ? <div className="un-state__action">{action}</div> : null}
    </div>
  );
}

/** Nothing to show yet. Say why and offer the next step. */
export function EmptyState({ icon, ...rest }: StateProps) {
  return <StateBase {...rest} kind="empty" media={icon === undefined ? <Icon icon={InboxIcon} size="lg" /> : icon} />;
}

/** Content is on its way. role="status" (polite live region) announces the title; aria-busy marks it as pending. */
export function LoadingState({ icon, ...rest }: StateProps) {
  return (
    <StateBase
      {...rest}
      kind="loading"
      role="status"
      aria-live="polite"
      media={icon === undefined ? <Skeleton variant="circle" width="var(--un-space-10)" /> : icon}
    />
  );
}

/** Something failed. Say what, and offer retry in the action slot. */
export function ErrorState({ icon, onRetry, retryLabel = "Try again", action, ...rest }: ErrorStateProps) {
  const retry = onRetry ? <Button variant="secondary" onClick={onRetry}>{retryLabel}</Button> : null;
  const actions = retry || action ? <>{retry}{action}</> : undefined;
  return <StateBase {...rest} action={actions} kind="error" role="alert" media={icon === undefined ? <Icon icon={AlertCircleIcon} size="lg" /> : icon} />;
}
