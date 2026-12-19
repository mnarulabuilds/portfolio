/**
 * Geometry helpers for framing an arbitrary model inside a camera frustum.
 *
 * Imported models come in wildly different units (a logo may be 0.06 or 100
 * units wide). Instead of hand-tuning a scale per model, we normalise every
 * model to a bounding sphere of known radius and move the camera back just far
 * enough that the sphere fits inside both the vertical and horizontal field of
 * view. Because a sphere is rotation-invariant, the model stays fully visible
 * while it floats or is orbited by the user.
 */

const DEG_TO_RAD = Math.PI / 180;

/** Horizontal field of view (radians) for a vertical FOV in degrees and an aspect ratio. */
export function horizontalFov(verticalFovDeg: number, aspect: number): number {
  const vertical = verticalFovDeg * DEG_TO_RAD;
  return 2 * Math.atan(Math.tan(vertical / 2) * aspect);
}

/**
 * Camera distance from the sphere centre so that a sphere of `radius` fits in
 * view with `margin` (1 = touching the edges, 1.2 = 20% breathing room).
 */
export function fitDistance(
  radius: number,
  verticalFovDeg: number,
  aspect: number,
  margin = 1.2
): number {
  if (!(radius > 0) || !(verticalFovDeg > 0) || !(aspect > 0)) return 0;
  const vertical = verticalFovDeg * DEG_TO_RAD;
  const limitingFov = Math.min(vertical, horizontalFov(verticalFovDeg, aspect));
  return (radius * margin) / Math.sin(limitingFov / 2);
}

/** Uniform scale that normalises a sphere of `radius` to `targetRadius`. */
export function normalizeScale(radius: number, targetRadius = 1): number {
  if (!(radius > 0) || !Number.isFinite(radius)) return 1;
  return targetRadius / radius;
}
