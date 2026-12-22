import { Children, cloneElement, isValidElement, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Icon } from "@unison/icons";
import { Building03Icon, UserIcon } from "@hugeicons/core-free-icons";
import { formatNumber, useLocale } from "../../locale/locale";
import { cx } from "../../shared/cx";
import "../tones/tones.css";
import "./Avatar.css";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface AvatarProps extends Omit<React.ComponentPropsWithoutRef<"span">, "children"> {
  /** Picture. If it fails to load, initials or the icon take over. */
  src?: string;
  /** Full name. Gives the initials and the accessible name. */
  name?: string;
  /** Custom fallback icon. Pass an `<Icon />`. */
  icon?: ReactNode;
  size?: AvatarSize;
  /** person = round, company = squarer. */
  shape?: "person" | "company";
  /** Colour of the initials fallback. */
  tone?: "neutral" | "accent";
}

const initialsOf = (name?: string) => {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "";
  const first = [...parts[0]][0] ?? "";
  const last = parts.length > 1 ? [...parts[parts.length - 1]][0] ?? "" : "";
  return (first + last).toLocaleUpperCase();
};

/** A person or a company: a picture, else initials, else an icon. */
export function Avatar({ src, name, icon, size = "md", shape = "person", tone = "neutral", className, ...rest }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const initials = shape === "person" ? initialsOf(name) : "";
  const showImage = Boolean(src) && !failed;
  return (
    <span {...rest} className={cx("un-avatar", "un-toned", className)} data-size={size} data-shape={shape} data-tone={tone} data-fallback={showImage ? undefined : initials ? "initials" : "icon"} role={name ? "img" : undefined} aria-label={name} aria-hidden={name ? undefined : true}>
      {showImage ? <img className="un-avatar__image" src={src} alt="" onError={() => setFailed(true)} /> : initials ? <span className="un-avatar__initials" aria-hidden="true">{initials}</span> : <span className="un-avatar__icon" aria-hidden="true">{icon ?? <Icon icon={shape === "company" ? Building03Icon : UserIcon} size={size === "xs" ? "sm" : "md"} />}</span>}
    </span>
  );
}

export interface AvatarGroupProps extends React.ComponentPropsWithoutRef<"div"> {
  /** How many avatars show before "+N". Default 4. */
  max?: number;
  size?: AvatarSize;
  /** Words for the hidden ones, e.g. "2 more people". Receives the count. */
  moreLabel?: (count: number) => string;
}

/** Overlapping avatars. Pass `<Avatar />` children; the rest become "+2". */
export function AvatarGroup({ max = 4, size = "md", moreLabel, className, children, ...rest }: AvatarGroupProps) {
  const { locale } = useLocale();
  const items = Children.toArray(children);
  const shown = items.slice(0, max).map((c) => (isValidElement<AvatarProps>(c) ? cloneElement(c, { size }) : c));
  const hidden = items.length - shown.length;
  return (
    <div {...rest} role="group" className={cx("un-avatar-group", className)} data-size={size}>
      {shown}
      {hidden > 0 ? <span className="un-avatar un-avatar-group__more" data-size={size} data-shape="person" role="img" aria-label={moreLabel?.(hidden)}><span className="un-avatar__initials" aria-hidden={moreLabel ? true : undefined}>+{formatNumber(hidden, locale)}</span></span> : null}
    </div>
  );
}
