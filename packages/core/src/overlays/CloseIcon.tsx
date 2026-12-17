import { useDirection } from "@base-ui/react/direction-provider";
import { Icon } from "@unison/icons";
import { useEffect, useState } from "react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";

/** Shared close glyph for overlays. Decorative: the button carries the label. */
export function CloseIcon() {
  return <Icon icon={Cancel01Icon} size="sm" />;
}

export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

/**
 * Gap between a trigger and its floating popup, and from the viewport edge.
 * Base UI positioners take a number in CSS px; this mirrors `space.2` (8px).
 * Keep in sync with tokens/core (recorded in agents/DECISIONS.md).
 */
export const OVERLAY_GAP = 8;

/**
 * Writing direction for gesture mapping (swipe to dismiss).
 * Order: explicit prop, then a Base UI <DirectionProvider>, then the document's `dir` (read after mount,
 * because frameworks often set it in an effect after the first render).
 */
export function useInlineDir(dir?: "ltr" | "rtl"): "ltr" | "rtl" {
  const ctx = useDirection();
  const [docDir, setDocDir] = useState<"ltr" | "rtl">("ltr");
  useEffect(() => {
    const read = () => setDocDir(document.documentElement.dir === "rtl" ? "rtl" : "ltr");
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
    return () => mo.disconnect();
  }, []);
  return dir ?? (ctx === "rtl" || docDir === "rtl" ? "rtl" : "ltr");
}
