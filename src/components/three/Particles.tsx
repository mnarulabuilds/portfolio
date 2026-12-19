import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { BufferAttribute, Points } from "three";
import { createSeededRandom } from "../../lib/math";

type ParticlesProps = Readonly<{
  count?: number;
  animate?: boolean;
}>;

const SPREAD = 10;
const FLOOR_Y = -2;

/** Gently falling "dust" in front of the hero room. */
const Particles = ({ count = 80, animate = true }: ParticlesProps) => {
  const points = useRef<Points | null>(null);

  const { positions, startY, speeds } = useMemo(() => {
    const random = createSeededRandom(count * 97 + 13);
    const positionArray = new Float32Array(count * 3);
    const startArray = new Float32Array(count);
    const speedArray = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      const y = random() * SPREAD + 5;
      positionArray[i * 3] = (random() - 0.5) * SPREAD;
      positionArray[i * 3 + 1] = y;
      positionArray[i * 3 + 2] = (random() - 0.5) * SPREAD;
      startArray[i] = y;
      speedArray[i] = 0.005 + random() * 0.001;
    }
    return { positions: positionArray, startY: startArray, speeds: speedArray };
  }, [count]);

  useFrame((_, delta) => {
    const attribute = points.current?.geometry.getAttribute("position") as
      BufferAttribute | undefined;
    if (!animate || !attribute) return;
    // Normalise to 60 fps so the fall speed is frame-rate independent.
    const step = Math.min(delta * 60, 3);
    const array = attribute.array as Float32Array;
    for (let i = 0; i < count; i += 1) {
      const index = i * 3 + 1;
      const next = (array[index] ?? 0) - (speeds[i] ?? 0) * step;
      array[index] = next < FLOOR_Y ? (startY[i] ?? 0) : next;
    }
    attribute.needsUpdate = true;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#ffffff" size={0.05} transparent opacity={0.85} depthWrite={false} />
    </points>
  );
};

export default Particles;
