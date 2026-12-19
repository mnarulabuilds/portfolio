import { useEffect, useRef } from "react";
import { useFinePointer, usePrefersReducedMotion } from "../hooks/useMediaQuery";
import { lerp } from "../lib/math";

const INTERACTIVE = "a, button, input, textarea, select, [role='button'], label";

/**
 * Decorative cursor for mouse users. Uses a single rAF loop that only runs
 * while the ring is catching up with the pointer, and is disabled entirely for
 * touch devices and reduced-motion users.
 */
const CustomCursor = () => {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const finePointer = useFinePointer();
  const reducedMotion = usePrefersReducedMotion();
  const enabled = finePointer && !reducedMotion;

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!enabled || !dot || !ring) return undefined;

    document.body.classList.add("has-custom-cursor");
    const target = { x: -100, y: -100 };
    const current = { x: -100, y: -100 };
    let frame = 0;

    const render = () => {
      current.x = lerp(current.x, target.x, 0.25);
      current.y = lerp(current.y, target.y, 0.25);
      ring.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) translate(-50%, -50%)`;
      const settled = Math.abs(current.x - target.x) < 0.2 && Math.abs(current.y - target.y) < 0.2;
      frame = settled ? 0 : requestAnimationFrame(render);
    };

    const onMove = (event: PointerEvent) => {
      target.x = event.clientX;
      target.y = event.clientY;
      dot.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%)`;
      dot.classList.add("is-visible");
      ring.classList.add("is-visible");
      if (!frame) frame = requestAnimationFrame(render);
    };

    const onOver = (event: PointerEvent) => {
      const interactive = event.target instanceof Element && event.target.closest(INTERACTIVE);
      ring.classList.toggle("is-hovering", Boolean(interactive));
    };

    const onLeave = () => {
      dot.classList.remove("is-visible");
      ring.classList.remove("is-visible");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      document.body.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
    </>
  );
};

export default CustomCursor;
