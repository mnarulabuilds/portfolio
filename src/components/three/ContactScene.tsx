import { OrbitControls } from "@react-three/drei/core/OrbitControls";
import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, type ComponentProps } from "react";
import { PCFShadowMap } from "three";
import { asset } from "../../lib/asset";
import { MEDIA } from "../../lib/environment";
import { useFinePointer, useMediaQuery } from "../../hooks/useMediaQuery";
import type { SceneRenderProps } from "../LazyScene";
import { useModel } from "./gltf";

const COMPUTER_MODEL = asset("models/computer-optimized-transformed.glb");

const Computer = ({ onReady, ...props }: ComponentProps<"group"> & { onReady: () => void }) => {
  const { scene } = useModel(COMPUTER_MODEL);
  const root = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      child.castShadow = true;
    });
    return clone;
  }, [scene]);
  useEffect(onReady, [onReady]);

  return (
    <group {...props} dispose={null}>
      <primitive object={root} />
    </group>
  );
};

const ContactScene = ({ active, reducedMotion, onReady }: SceneRenderProps) => {
  const isMobile = useMediaQuery(MEDIA.mobile);
  const finePointer = useFinePointer();
  const animate = active && !reducedMotion;

  return (
    <Canvas
      shadows={isMobile ? false : { type: PCFShadowMap }}
      dpr={isMobile ? 1 : [1, 1.5]}
      frameloop={animate ? "always" : "demand"}
      camera={{ position: [0, 3, 7], fov: 45 }}
      gl={{ antialias: !isMobile, alpha: true, powerPreference: "low-power" }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.6} color="#fff4e6" />
      <directionalLight position={[5, 5, 3]} intensity={2.2} color="#ffd9b3" />
      <directionalLight
        position={[5, 9, 1]}
        castShadow={!isMobile}
        intensity={2.2}
        color="#ffd9b3"
        shadow-mapSize={[1024, 1024]}
      />
      <mesh receiveShadow position={[0, -1.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#a46b2d" />
      </mesh>
      <Suspense fallback={null}>
        <Computer scale={0.03} position={[0, -1.49, -2]} onReady={onReady} />
      </Suspense>
      <OrbitControls
        enabled={finePointer}
        enableZoom={false}
        enablePan={false}
        autoRotate={animate}
        autoRotateSpeed={0.6}
        minPolarAngle={Math.PI / 5}
        maxPolarAngle={Math.PI / 2}
      />
    </Canvas>
  );
};

export default ContactScene;
