import { useFrame } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import { type Mesh, MeshStandardMaterial } from "three";
import { makeBarGeometry } from "@/lib/three/bar-geometry";
import { logoBars, poseAt } from "@/lib/three/logo-poses";

type Props = {
  /** 0 is the upright logo, 1 the table. Read every frame. */
  fold: RefObject<number>;
};

/** The LYTE logo built from rounded bars, folding into a table. */
export function LogoTable({ fold }: Props) {
  const meshes = useRef<(Mesh | null)[]>([]);

  const geometries = useMemo(
    () => logoBars.map((bar) => makeBarGeometry(bar.upright.size, bar.table.size)),
    [],
  );

  const materials = useMemo(() => {
    const byColour = new Map<string, MeshStandardMaterial>();
    for (const bar of logoBars) {
      if (!byColour.has(bar.colour)) {
        byColour.set(bar.colour, new MeshStandardMaterial({ color: bar.colour, roughness: 0.55 }));
      }
    }
    return byColour;
  }, []);

  useEffect(
    () => () => {
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials.values()) material.dispose();
    },
    [geometries, materials],
  );

  const lastFold = useRef(-1);

  useFrame(() => {
    const t = fold.current;
    if (t === lastFold.current) return;
    lastFold.current = t;
    logoBars.forEach((bar, index) => {
      const mesh = meshes.current[index];
      if (!mesh) return;
      const pose = poseAt(bar, t);
      mesh.position.set(...pose.center);
      mesh.rotation.set(...pose.rotation);
      if (mesh.morphTargetInfluences) mesh.morphTargetInfluences[0] = t;
    });
  });

  return (
    <group>
      {logoBars.map((bar, index) => (
        <mesh
          key={bar.id}
          ref={(mesh) => {
            meshes.current[index] = mesh;
          }}
          // Passed to the constructor, which sets up the morph target slots.
          args={[geometries[index], materials.get(bar.colour)]}
          position={bar.upright.center}
          rotation={bar.upright.rotation}
        />
      ))}
    </group>
  );
}
