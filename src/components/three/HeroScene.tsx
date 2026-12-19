import { OrbitControls } from "@react-three/drei/core/OrbitControls";
import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { MEDIA } from "../../lib/environment";
import { useFinePointer, useMediaQuery } from "../../hooks/useMediaQuery";
import type { SceneRenderProps } from "../LazyScene";
import Particles from "./Particles";
import { Room } from "./Room";

const HeroLights = () => (
  <>
    <ambientLight intensity={0.25} color="#1a1a40" />
    <spotLight position={[2, 5, 6]} angle={0.15} penumbra={0.2} intensity={80} color="white" />
    <spotLight position={[4, 5, 4]} angle={0.3} penumbra={0.5} intensity={30} color="#4cc9f0" />
    <spotLight position={[-3, 5, 5]} angle={0.4} penumbra={1} intensity={45} color="#9d4edd" />
    <pointLight position={[0, 1, 0]} intensity={8} color="#7209b7" />
    <pointLight position={[1, 2, -2]} intensity={8} color="#0d00a4" />
  </>
);

const HeroScene = ({ active, reducedMotion, onReady }: SceneRenderProps) => {
  const isMobile = useMediaQuery(MEDIA.mobile);
  const finePointer = useFinePointer();
  const animate = active && !reducedMotion;

  return (
    <Canvas
      dpr={isMobile ? 1 : [1, 1.5]}
      frameloop={animate ? "always" : "demand"}
      gl={{
        antialias: !isMobile,
        alpha: true,
        stencil: false,
        powerPreference: "high-performance",
      }}
      camera={{ position: [0, 0, 15], fov: 45 }}
      aria-hidden="true"
    >
      <HeroLights />
      <Suspense fallback={null}>
        <Particles count={isMobile ? 30 : 70} animate={animate} />
        <group
          scale={isMobile ? 1.15 : 1}
          position={[0, isMobile ? -3.6 : -3.5, 0]}
          rotation={[0, -Math.PI / 4, 0]}
        >
          <Room onReady={onReady} />
        </group>
      </Suspense>
      {/* Zoom is disabled so the mouse wheel always scrolls the page. */}
      <OrbitControls
        enabled={finePointer}
        enablePan={false}
        enableZoom={false}
        enableDamping={!reducedMotion}
        minPolarAngle={Math.PI / 5}
        maxPolarAngle={Math.PI / 2}
        minAzimuthAngle={-Math.PI / 4}
        maxAzimuthAngle={Math.PI / 4}
      />
    </Canvas>
  );
};

export default HeroScene;
