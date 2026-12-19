import { Float } from "@react-three/drei/core/Float";
import { OrbitControls } from "@react-three/drei/core/OrbitControls";
import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect } from "react";
import type { SkillModel } from "../../content/types";
import { useFinePointer } from "../../hooks/useMediaQuery";
import type { SceneRenderProps } from "../LazyScene";
import FitModel from "./FitModel";
import { useModel } from "./gltf";

type ModelProps = Readonly<{ model: SkillModel; onReady: () => void }>;

const Model = ({ model, onReady }: ModelProps) => {
  const { scene } = useModel(model.modelPath);
  useEffect(onReady, [onReady]);
  return <FitModel object={scene} rotation={model.rotation} tint={model.tint} margin={1.35} />;
};

type SkillSceneProps = SceneRenderProps & Readonly<{ model: SkillModel }>;

const SkillScene = ({ model, active, reducedMotion, onReady }: SkillSceneProps) => {
  // Orbit controls swallow touch-scrolling, so only offer them to mouse users.
  const finePointer = useFinePointer();
  const animate = active && !reducedMotion;

  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={animate ? "always" : "demand"}
      camera={{ fov: 35, position: [0, 0, 6] }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.8} />
      <hemisphereLight args={["#d9ecff", "#1a1a40", 0.8]} />
      <directionalLight position={[4, 5, 6]} intensity={1.6} />
      <Suspense fallback={null}>
        {reducedMotion ? (
          <Model model={model} onReady={onReady} />
        ) : (
          <Float
            speed={2}
            rotationIntensity={0.4}
            floatIntensity={0.6}
            floatingRange={[-0.08, 0.08]}
          >
            <Model model={model} onReady={onReady} />
          </Float>
        )}
      </Suspense>
      {finePointer ? (
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={animate}
          autoRotateSpeed={1.2}
          enableDamping={!reducedMotion}
        />
      ) : null}
    </Canvas>
  );
};

export default SkillScene;
