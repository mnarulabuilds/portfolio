import { useEffect, useState } from "react";

export const easeOutCubic = (t: number): number => 1 - (1 - Math.min(Math.max(t, 0), 1)) ** 3;

/**
 * Animate an integer from 0 to `target` once `start` becomes true. When
 * animation is disabled the final value is returned directly, so the correct
 * number is always shown to reduced-motion users.
 */
export function useCountUp(target: number, start: boolean, animate: boolean, durationMs = 1400) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!animate || !start) return undefined;
    let frame = 0;
    const begin = performance.now();
    const tick = (now: number) => {
      const progress = (now - begin) / durationMs;
      setValue(Math.round(easeOutCubic(progress) * target));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animate, durationMs, start, target]);

  return animate ? value : target;
}
