import { useTexture } from "@react-three/drei/core/Texture";
import { useEffect, useMemo, type ComponentProps } from "react";
import { MeshPhongMaterial, MeshStandardMaterial, type Material, type Mesh } from "three";
import { asset } from "../../lib/asset";
import { useModel } from "./gltf";

const ROOM_MODEL = asset("models/optimized-room.glb");
const MATCAP = asset("images/textures/mat1.webp");

type RoomProps = ComponentProps<"group"> & Readonly<{ onReady?: () => void }>;

/**
 * Developer-room hero model. The scene graph is rendered as-is (so node
 * transforms added by mesh quantisation are respected) and a handful of
 * meshes get stylised materials by name.
 */
export function Room({ onReady, ...props }: RoomProps) {
  const { scene } = useModel(ROOM_MODEL);
  const matcap = useTexture(MATCAP);

  const { root, materials } = useMemo(() => {
    const table = new MeshPhongMaterial({ color: "#582f0e" });
    const white = new MeshPhongMaterial({ color: "#ffffff" });
    const overrides: Record<string, Material> = {
      _________6_blinn1_0: new MeshPhongMaterial({ color: "#d90429" }),
      body1_blinn1_0: new MeshPhongMaterial({ map: matcap }),
      cabin_blinn1_0: table,
      table_blinn1_0: table,
      chair_body_blinn1_0: new MeshPhongMaterial({ color: "#000000" }),
      comp_blinn1_0: new MeshStandardMaterial({ color: "#ffffff" }),
      pillows_blinn1_0: new MeshPhongMaterial({ color: "#8338ec" }),
      radiator_blinn1_0: white,
    };

    const clone = scene.clone(true);
    clone.traverse((child) => {
      const material = overrides[child.name];
      if (material && (child as Mesh).isMesh) (child as Mesh).material = material;
    });
    return { root: clone, materials: [...new Set(Object.values(overrides))] };
  }, [matcap, scene]);

  useEffect(() => () => materials.forEach((material) => material.dispose()), [materials]);
  useEffect(() => onReady?.(), [onReady]);

  return (
    <group {...props} dispose={null}>
      <primitive object={root} />
    </group>
  );
}
