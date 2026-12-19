import { useEffect, useState } from "react";

type IdleWindow = Window & {
  requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
  cancelIdleCallback?: (handle: number) => void;
};

/**
 * Becomes true once the page has loaded and the main thread is idle, so
 * non-critical work (3D scenes, large decoders) never competes with the
 * Largest Contentful Paint.
 */
export function useIdle(timeoutMs = 2500): boolean {
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    const win = window as IdleWindow;
    let idleHandle: number | undefined;
    let timer: number | undefined;

    const markIdle = () => setIdle(true);
    const scheduleIdle = () => {
      if (typeof win.requestIdleCallback === "function") {
        idleHandle = win.requestIdleCallback(markIdle, { timeout: timeoutMs });
      } else {
        timer = window.setTimeout(markIdle, 200);
      }
    };

    if (document.readyState === "complete") scheduleIdle();
    else window.addEventListener("load", scheduleIdle, { once: true });

    return () => {
      window.removeEventListener("load", scheduleIdle);
      if (idleHandle !== undefined) win.cancelIdleCallback?.(idleHandle);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [timeoutMs]);

  return idle;
}
