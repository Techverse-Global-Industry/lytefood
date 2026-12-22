import { useFrame } from "@react-three/fiber";
import { type RefObject, useRef } from "react";
import type { Group, MeshStandardMaterial, PointLight } from "three";
import { type DayClock, entrance } from "./day-clock";

const LAMPS = [-3.2, 0, 3.2];
const FLOOR = -1.97;

/** Soir: three warm lamps on the terrace behind the table, coming on one by one. */
export function TerraceLamps({ clock }: { clock: RefObject<DayClock> }) {
  const group = useRef<Group>(null);
  const bulbs = useRef<(MeshStandardMaterial | null)[]>([]);
  const glow = useRef<PointLight>(null);

  useFrame(() => {
    const c = clock.current;
    const offset = c.slide.soir;
    if (group.current) group.current.visible = Math.abs(offset) < 50;
    let lit = 0;
    bulbs.current.forEach((bulb, index) => {
      const on = entrance(c, "soir", 0.3 + index * 0.45, 0.35);
      lit += on;
      if (bulb) bulb.emissiveIntensity = 0.1 + 2.4 * on;
    });
    if (glow.current) glow.current.intensity = lit * 2.2;
  });

  return (
    <group ref={group} visible={false}>
      {LAMPS.map((x, index) => (
        <group key={x} position={[x, 0, -2.6]}>
          <mesh position-y={(FLOOR + 1.4) / 2}>
            <cylinderGeometry args={[0.05, 0.07, 1.4 - FLOOR, 12]} />
            <meshStandardMaterial color="#402417" roughness={0.7} />
          </mesh>
          <mesh position-y={1.5}>
            <sphereGeometry args={[0.28, 20, 12]} />
            <meshStandardMaterial
              ref={(material) => {
                bulbs.current[index] = material;
              }}
              color="#fff1d6"
              emissive="#ffb54a"
              emissiveIntensity={0.1}
            />
          </mesh>
        </group>
      ))}
      <pointLight ref={glow} position={[0, 1.6, -2]} color="#ffb54a" intensity={0} distance={9} />
    </group>
  );
}
