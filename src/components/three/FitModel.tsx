import { useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo } from "react";
import {
  Box3,
  Group,
  type Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Sphere,
  type Object3D,
} from "three";
import { fitDistance, normalizeScale } from "../../lib/fit";

type FitModelProps = Readonly<{
  object: Object3D;
  rotation?: readonly [number, number, number];
  /** Breathing room around the model: 1 = touching the frame edges. */
  margin?: number;
  tint?: string;
}>;

/**
 * Centre an arbitrary model, normalise it to a unit bounding sphere, and move
 * the camera so the sphere fits the canvas at any aspect ratio. Works for
 * every model regardless of its native units, and re-fits on resize.
 */
const FitModel = ({ object, rotation = [0, 0, 0], margin = 1.3, tint }: FitModelProps) => {
  const getState = useThree((state) => state.get);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const invalidate = useThree((state) => state.invalidate);

  const { wrapper, ownedMaterial } = useMemo(() => {
    const root = object.clone(true);
    const material = tint
      ? new MeshStandardMaterial({ color: tint, metalness: 0.15, roughness: 0.45 })
      : undefined;
    if (material) {
      root.traverse((child) => {
        if ((child as Mesh).isMesh) (child as Mesh).material = material;
      });
    }

    root.updateMatrixWorld(true);
    const sphere = new Box3().setFromObject(root).getBoundingSphere(new Sphere());
    root.position.sub(sphere.center);

    const group = new Group();
    group.add(root);
    group.scale.setScalar(normalizeScale(sphere.radius));
    return { wrapper: group, ownedMaterial: material };
  }, [object, tint]);

  useEffect(() => () => ownedMaterial?.dispose(), [ownedMaterial]);

  useLayoutEffect(() => {
    // three.js cameras are mutable scene objects, so read the live instance.
    const { camera } = getState();
    if (!(camera instanceof PerspectiveCamera) || width === 0 || height === 0) return;
    const distance = fitDistance(1, camera.fov, width / height, margin);
    camera.position.set(0, 0, distance);
    camera.near = distance / 50;
    camera.far = distance * 10;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [getState, height, invalidate, margin, width]);

  return (
    <group rotation={rotation as [number, number, number]}>
      <primitive object={wrapper} />
    </group>
  );
};

export default FitModel;
