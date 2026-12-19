import { useEffect, useRef } from "react";
import { scrollFraction } from "../lib/math";

/** Reading-progress bar. Writes a CSS transform directly: no React re-renders on scroll. */
const ScrollProgress = () => {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const fraction = scrollFraction(
        window.scrollY,
        document.documentElement.scrollHeight,
        window.innerHeight
      );
      if (barRef.current) barRef.current.style.transform = `scaleX(${fraction})`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="scroll-progress" aria-hidden="true">
      <div ref={barRef} className="scroll-progress-bar" />
    </div>
  );
};

export default ScrollProgress;
