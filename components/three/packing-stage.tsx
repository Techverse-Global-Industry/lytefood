import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { RoundedBox } from "./rounded-box";

const BOX = { width: 1.6, height: 0.55, depth: 1.1, wall: 0.04 } as const;
const KRAFT = "#c9a27e";
const DROP_SECONDS = 0.8;
const CLOSE_SECONDS = 0.7;
/** The lid starts folded back past upright, hinged on the back edge. */
const OPEN_ANGLE = -1.95;

function ease(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}

/** The dish lowers into the LYTE takeaway box, then the lid closes. Plays once. */
function Packing({ onReady }: { onReady: () => void }) {
  const invalidate = useThree((state) => state.invalidate);
  const dish = useRef<Group>(null);
  const lid = useRef<Group>(null);
  const start = useRef<number | null>(null);
  const frames = useRef(0);

  useFrame(({ camera }) => {
    const now = performance.now() / 1000;
    frames.current += 1;
    if (frames.current === 2) {
      start.current = now;
      onReady();
    }
    const elapsed = start.current === null ? 0 : now - start.current;
    const drop = ease(Math.min(1, elapsed / DROP_SECONDS));
    const close = ease(Math.min(1, Math.max(0, (elapsed - DROP_SECONDS) / CLOSE_SECONDS)));
    if (dish.current) dish.current.position.y = 1.4 - 1.3 * drop;
    if (lid.current) lid.current.rotation.x = OPEN_ANGLE * (1 - close);
    camera.lookAt(0, 0.3, 0);
    if (elapsed < DROP_SECONDS + CLOSE_SECONDS || frames.current < 3) invalidate();
  });

  const half = { x: BOX.width / 2, z: BOX.depth / 2 };
  return (
    <group>
      <RoundedBox
        size={[BOX.width, BOX.wall, BOX.depth]}
        position={[0, BOX.wall / 2, 0]}
        colour={KRAFT}
      />
      {[
        { size: [BOX.width, BOX.height, BOX.wall], position: [0, BOX.height / 2, half.z] },
        { size: [BOX.width, BOX.height, BOX.wall], position: [0, BOX.height / 2, -half.z] },
        { size: [BOX.wall, BOX.height, BOX.depth], position: [half.x, BOX.height / 2, 0] },
        { size: [BOX.wall, BOX.height, BOX.depth], position: [-half.x, BOX.height / 2, 0] },
      ].map((wall) => (
        <RoundedBox
          key={wall.position.join(",")}
          size={wall.size as [number, number, number]}
          position={wall.position as [number, number, number]}
          colour={KRAFT}
        />
      ))}
      <RoundedBox
        size={[BOX.width + 0.01, 0.16, 0.02]}
        position={[0, 0.3, half.z + 0.02]}
        colour="#2f52a2"
      />

      <group ref={dish} position-y={1.4}>
        <mesh position-y={0.06}>
          <cylinderGeometry args={[0.42, 0.38, 0.05, 32]} />
          <meshStandardMaterial color="#f7f3ec" roughness={0.4} />
        </mesh>
        <mesh position-y={0.16} scale={[0.32, 0.13, 0.26]}>
          <sphereGeometry args={[1, 24, 12]} />
          <meshStandardMaterial color="#d9a35b" roughness={0.8} />
        </mesh>
      </group>

      <group ref={lid} position={[0, BOX.height, -half.z]} rotation-x={OPEN_ANGLE}>
        <group position={[0, 0.02, half.z]}>
          <RoundedBox size={[BOX.width + 0.06, BOX.wall, BOX.depth + 0.06]} colour={KRAFT} />
          <RoundedBox size={[0.7, 0.04, 0.12]} position={[0, 0.035, 0]} colour="#ce5a39" />
        </group>
      </group>
    </group>
  );
}

/** A small scene above the WhatsApp link at checkout. */
export default function PackingStage({ onReady }: { onReady: () => void }) {
  return (
    <Canvas
      flat
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ fov: 30, position: [0, 2.8, 4.4] }}
      gl={{ antialias: true, alpha: false }}
    >
      <color attach="background" args={["#ffffff"]} />
      <hemisphereLight args={["#ffffff", "#d9c7b4", 1.4]} />
      <directionalLight position={[2, 5, 3]} intensity={1.8} />
      <Packing onReady={onReady} />
    </Canvas>
  );
}
