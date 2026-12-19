import { useEffect, useState } from "react";

const ENGAGEMENT_EVENTS = [
  "pointermove",
  "pointerdown",
  "keydown",
  "wheel",
  "touchstart",
  "scroll",
] as const;

/**
 * Becomes true on the visitor's first interaction, or after `fallbackMs` once
 * the page has loaded. Heavy, decorative work (WebGL scenes) waits for this so
 * it never competes with loading, Total Blocking Time or the first input.
 */
export function useEngaged(fallbackMs = 6000): boolean {
  const [engaged, setEngaged] = useState(false);

  useEffect(() => {
    if (engaged) return undefined;
    const engage = () => setEngaged(true);
    let timer: number | undefined;
    const startTimer = () => {
      timer = window.setTimeout(engage, fallbackMs);
    };

    for (const type of ENGAGEMENT_EVENTS) {
      window.addEventListener(type, engage, { once: true, passive: true });
    }
    if (document.readyState === "complete") startTimer();
    else window.addEventListener("load", startTimer, { once: true });

    return () => {
      for (const type of ENGAGEMENT_EVENTS) window.removeEventListener(type, engage);
      window.removeEventListener("load", startTimer);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [engaged, fallbackMs]);

  return engaged;
}
