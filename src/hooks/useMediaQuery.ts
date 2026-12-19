import { useCallback, useSyncExternalStore } from "react";
import { matchesMedia, MEDIA } from "../lib/environment";

/** Subscribe to a CSS media query. Tear-free and SSR/test safe. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
        return () => undefined;
      }
      const media = window.matchMedia(query);
      media.addEventListener?.("change", onChange);
      return () => media.removeEventListener?.("change", onChange);
    },
    [query]
  );

  return useSyncExternalStore(
    subscribe,
    () => matchesMedia(query),
    () => false
  );
}

export const usePrefersReducedMotion = () => useMediaQuery(MEDIA.reducedMotion);
export const useFinePointer = () => useMediaQuery(MEDIA.finePointer);
