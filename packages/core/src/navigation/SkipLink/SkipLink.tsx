import { useWords } from "../../locale/locale";
import "./SkipLink.css";

export interface SkipLinkProps extends Omit<React.ComponentPropsWithoutRef<"a">, "children"> {
  /** Id of the main content, with the hash. Default `#main`. */
  href?: string;
  /** Replaces the built-in words. */
  children?: React.ReactNode;
}

/** First focusable thing on the page. Hidden until a keyboard user tabs to it. Put `id="main"` on the main content. */
export function SkipLink({ href = "#main", children, className, ...rest }: SkipLinkProps) {
  const w = useWords();
  return (
    <a {...rest} href={href} className={["un-skip-link", className ?? ""].filter(Boolean).join(" ")}>
      {children ?? w.skipToContent}
    </a>
  );
}
