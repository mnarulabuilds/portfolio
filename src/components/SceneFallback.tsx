import type { ReactNode } from "react";

type SceneFallbackProps = Readonly<{
  label: string;
  priority?: boolean;
  imageSrc?: string;
  imageSrcSet?: string;
  imageSizes?: string;
  /** Show a subtle loading shimmer (while a model downloads). */
  loading?: boolean;
  /** Interactive extras (e.g. an opt-in button). Kept outside the image role. */
  children?: ReactNode;
}>;

/**
 * Lightweight stand-in for a 3D scene: shown while loading, when 3D is turned
 * off, or when WebGL fails. Always has the same footprint as the scene, so
 * swapping between them never shifts layout (CLS).
 */
const SceneFallback = ({
  label,
  priority = false,
  imageSrc,
  imageSrcSet,
  imageSizes,
  loading = false,
  children,
}: SceneFallbackProps) => (
  <div className={`scene-fallback${loading ? " is-loading" : ""}`} aria-busy={loading || undefined}>
    {imageSrc ? (
      <img
        src={imageSrc}
        srcSet={imageSrcSet}
        sizes={imageSizes}
        alt={label}
        width={112}
        height={112}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
      />
    ) : (
      <span role="img" aria-label={label} className="scene-fallback-label" />
    )}
    {children}
  </div>
);

export default SceneFallback;
