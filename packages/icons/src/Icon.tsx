import { HugeiconsIcon } from "@hugeicons/react";
import type { IconSvgElement } from "@hugeicons/react";
import "./Icon.css";

export type IconSize = "sm" | "md" | "lg";
export type IconSvg = IconSvgElement;

export interface IconProps extends Omit<React.SVGProps<SVGSVGElement>, "ref" | "size" | "strokeWidth"> {
  /** Icon data imported individually, e.g. `import { ArrowRight01Icon } from "@hugeicons/core-free-icons"`. */
  icon: IconSvg;
  /** sm 16, md 20, lg 24 (from --un-icon-size-*). */
  size?: IconSize;
  /** Accessible name. Without it the icon is decorative and hidden from assistive tech. */
  label?: string;
  /** Flip horizontally under dir="rtl". Use for arrows, chevrons, back/forward. */
  mirrorInRtl?: boolean;
}

export function Icon({ icon, size = "md", label, mirrorInRtl = false, className, ...rest }: IconProps) {
  const classes = ["un-icon", mirrorInRtl ? "un-icon--mirror" : "", className ?? ""].filter(Boolean).join(" ");
  return (
    <HugeiconsIcon
      {...rest}
      icon={icon}
      className={classes}
      data-size={size}
      size={20}
      strokeWidth={1.5}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
      focusable="false"
    />
  );
}
