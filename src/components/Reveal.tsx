import type { CSSProperties, ElementType, ReactNode } from "react";
import { useInView } from "../hooks/useInView";

type RevealProps = Readonly<{
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** Stagger delay in milliseconds. */
  delay?: number;
}>;

/**
 * Fade/slide content in the first time it scrolls into view. Pure CSS
 * transitions driven by a single IntersectionObserver: no animation library,
 * no work on the main thread while scrolling. Content is visible by default
 * when JS or IntersectionObserver is unavailable, and reduced-motion users get
 * no movement (handled in CSS).
 */
const Reveal = ({ children, as: Tag = "div", className = "", delay = 0 }: RevealProps) => {
  const [ref, inView] = useInView<HTMLElement>({ rootMargin: "0px 0px -10% 0px", once: true });
  const style = delay ? ({ "--reveal-delay": `${delay}ms` } as CSSProperties) : undefined;

  return (
    <Tag
      ref={ref}
      className={`reveal ${inView ? "is-visible" : ""} ${className}`.trim()}
      style={style}
    >
      {children}
    </Tag>
  );
};

export default Reveal;
