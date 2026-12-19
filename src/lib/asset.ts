/**
 * Prefix a `public/` asset path with Vite's runtime base URL.
 *
 * Required for GitHub Project Pages, where the site is served from a sub-path
 * such as `/portfolio/` instead of the domain root.
 */
export function asset(path = "", base: string = import.meta.env.BASE_URL): string {
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  return `${normalizedBase}${path.replace(/^\/+/, "")}`;
}

/** Build a responsive `srcSet` for images exported as `<base>-<width>.webp`. */
export function responsiveSrcSet(base: string, widths: ReadonlyArray<number>): string {
  return widths.map((width) => `${asset(`${base}-${width}.webp`)} ${width}w`).join(", ");
}
