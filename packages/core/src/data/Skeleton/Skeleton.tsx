import "./Skeleton.css";

export type SkeletonVariant = "text" | "block" | "circle";

export interface SkeletonProps extends React.ComponentPropsWithoutRef<"span"> {
  /** text = one line, block = rectangle, circle = avatar. */
  variant?: SkeletonVariant;
  /** Inline size as any CSS length (token calc preferred), e.g. `"60%"`. Defaults: text 100%, block 100%, circle space-10. */
  width?: string;
  /** Block size for `block` (default space-16). Circle uses `width` for both. */
  height?: string;
  /** Number of text lines. The last line is shorter. */
  lines?: number;
}

/** Decorative placeholder. Hidden from assistive tech: announce loading on the parent (aria-busy). */
export function Skeleton({ variant = "text", width, height, lines = 1, className, style, ...rest }: SkeletonProps) {
  const cls = ["un-skeleton", className ?? ""].filter(Boolean).join(" ");
  const vars = { ...(width ? { "--_w": width } : {}), ...(height ? { "--_h": height } : {}), ...style } as React.CSSProperties;
  if (variant === "text" && lines > 1) {
    return (
      <span className="un-skeleton-lines" aria-hidden="true" style={vars}>
        {Array.from({ length: lines }, (_, i) => (
          <span key={i} {...rest} className={cls} data-variant="text" data-last={i === lines - 1 ? "" : undefined} />
        ))}
      </span>
    );
  }
  return <span {...rest} className={cls} data-variant={variant} aria-hidden="true" style={vars} />;
}
