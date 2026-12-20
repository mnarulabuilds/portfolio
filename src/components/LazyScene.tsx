import { Suspense, useCallback, useState, type ReactNode } from "react";
import { useExperience } from "../context/experience";
import { useEngaged } from "../hooks/useEngaged";
import { useIdle } from "../hooks/useIdle";
import { useInView } from "../hooks/useInView";
import ErrorBoundary from "./ErrorBoundary";
import SceneFallback from "./SceneFallback";

export type SceneRenderProps = Readonly<{
  /** True while the scene is on (or near) screen; render loops pause otherwise. */
  active: boolean;
  reducedMotion: boolean;
  onReady: () => void;
}>;

type LazySceneProps = Readonly<{
  label: string;
  priority?: boolean;
  /** Static image shown while loading, when 3D is off, or if WebGL fails. */
  fallbackImage?: string;
  fallbackSrcSet?: string;
  fallbackSizes?: string;
  className?: string;
  render: (props: SceneRenderProps) => ReactNode;
}>;

/**
 * Lifecycle manager for decorative WebGL scenes:
 *  1. Nothing loads until the page is idle and the visitor has interacted
 *     (or the page has been quiet for a few seconds). A pre-rendered image of
 *     the same scene is shown meanwhile, so this is visually seamless and keeps
 *     WebGL setup off the load path (LCP, TBT, INP).
 *  2. The canvas mounts the first time it approaches the viewport and then
 *     stays mounted, so WebGL contexts are never churned while scrolling.
 *  3. Rendering pauses whenever the scene is off-screen.
 *  4. 3D can be switched off globally (data saver, slow network, user choice)
 *     and any WebGL failure degrades to the static fallback.
 */
const LazyScene = ({
  label,
  priority = false,
  fallbackImage,
  fallbackSrcSet,
  fallbackSizes,
  className = "",
  render,
}: LazySceneProps) => {
  const { threeDEnabled, reducedMotion, decision, setPreference } = useExperience();
  const idle = useIdle();
  const engaged = useEngaged();
  const [ref, inView] = useInView<HTMLDivElement>({ rootMargin: "250px 0px" });
  const [hasBeenNear, setHasBeenNear] = useState(false);
  const [readyFor, setReadyFor] = useState(false);

  if (inView && !hasBeenNear) setHasBeenNear(true);

  const onReady = useCallback(() => setReadyFor(true), []);
  const shouldMount = threeDEnabled && idle && engaged && hasBeenNear;
  // Unmounting the canvas (3D switched off) means the next mount must load again.
  if (!shouldMount && readyFor) setReadyFor(false);
  const ready = shouldMount && readyFor;

  const fallback = (
    <SceneFallback
      label={label}
      priority={priority}
      imageSrc={fallbackImage}
      imageSrcSet={fallbackSrcSet}
      imageSizes={fallbackSizes}
      loading={shouldMount && !ready}
    >
      {!threeDEnabled && decision.reason !== "no-webgl" ? (
        <button type="button" className="scene-optin" onClick={() => setPreference("on")}>
          View in 3D
        </button>
      ) : null}
    </SceneFallback>
  );

  return (
    <div ref={ref} className={`scene ${ready ? "is-ready" : ""} ${className}`.trim()}>
      {shouldMount ? (
        <ErrorBoundary
          fallback={
            <SceneFallback
              label={label}
              imageSrc={fallbackImage}
              imageSrcSet={fallbackSrcSet}
              imageSizes={fallbackSizes}
            />
          }
        >
          <Suspense fallback={null}>
            <div className="scene-canvas">{render({ active: inView, reducedMotion, onReady })}</div>
          </Suspense>
        </ErrorBoundary>
      ) : null}
      {ready ? null : <div className="scene-overlay">{fallback}</div>}
    </div>
  );
};

export default LazyScene;
