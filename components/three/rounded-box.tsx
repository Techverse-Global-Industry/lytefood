import { useEffect, useMemo } from "react";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type Props = {
  size: [number, number, number];
  position?: [number, number, number];
  colour: string;
};

/** A box with softly rounded edges, in the logo's style. */
export function RoundedBox({ size, position = [0, 0, 0], colour }: Props) {
  const [width, height, depth] = size;
  const geometry = useMemo(
    () => new RoundedBoxGeometry(width, height, depth, 2, Math.min(width, height, depth) / 2.5),
    [width, height, depth],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} position={position}>
      <meshStandardMaterial color={colour} roughness={0.75} />
    </mesh>
  );
}
