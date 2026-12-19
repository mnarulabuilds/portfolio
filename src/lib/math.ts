/** Linear interpolation between `from` and `to`. */
export const lerp = (from: number, to: number, amount: number): number =>
  from + (to - from) * amount;

/** Fraction of the document scrolled, clamped to [0, 1]. */
export function scrollFraction(scrollY: number, scrollHeight: number, viewport: number): number {
  const max = scrollHeight - viewport;
  if (max <= 0) return 0;
  return Math.min(1, Math.max(0, scrollY / max));
}

/**
 * Deterministic Park–Miller PRNG returning values in [0, 1). Used for stable
 * decorative layouts (particles) so renders are reproducible.
 */
export function createSeededRandom(seed: number): () => number {
  let value = Math.abs(Math.trunc(seed)) % 2147483647 || 1;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}
