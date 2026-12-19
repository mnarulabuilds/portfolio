/**
 * Browser capability probes. Every function is safe to call during tests or in
 * non-browser environments and never throws.
 */

export function matchesMedia(query: string): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  try {
    return window.matchMedia(query).matches;
  } catch {
    return false;
  }
}

export const MEDIA = {
  reducedMotion: "(prefers-reduced-motion: reduce)",
  finePointer: "(hover: hover) and (pointer: fine)",
  mobile: "(max-width: 767px)",
  tablet: "(max-width: 1023px)",
} as const;

let webglSupport: boolean | undefined;

/** Detect WebGL once and cache the answer (creating contexts is expensive). */
export function canUseWebGL(): boolean {
  if (webglSupport !== undefined) return webglSupport;
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    webglSupport = Boolean(context);
    // Release the probe context immediately so it does not count toward the
    // browser's active-context limit.
    (context as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglSupport = false;
  }
  return webglSupport;
}

/** Test helper: forget the cached WebGL probe result. */
export function resetWebGLProbe(): void {
  webglSupport = undefined;
}
