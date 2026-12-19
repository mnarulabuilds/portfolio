import { useGLTF } from "@react-three/drei/core/Gltf";
import { setConsoleFunction } from "three";
import { createThreeConsole } from "../../lib/threeConsole";

// Installed once, when the first 3D chunk loads.
setConsoleFunction(createThreeConsole());

/**
 * Models are compressed with meshopt (see scripts/optimize-models.mjs), whose
 * decoder ships inside three-stdlib, so the ~250 KB Draco decoder is never
 * downloaded. Draco is disabled explicitly.
 */
export function useModel(path: string) {
  return useGLTF(path, false, true);
}
