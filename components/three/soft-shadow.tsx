import { useEffect, useMemo } from "react";
import { CanvasTexture } from "three";

type Props = {
  width: number;
  depth: number;
  y: number;
  z?: number;
  opacity: number;
};

/** A soft shadow baked into a small gradient texture, instead of live shadow maps. */
export function SoftShadow({ width, depth, y, z = 0, opacity }: Props) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const context = canvas.getContext("2d");
    if (context) {
      const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
      gradient.addColorStop(0, "rgba(64, 36, 23, 1)");
      gradient.addColorStop(0.55, "rgba(64, 36, 23, 0.5)");
      gradient.addColorStop(1, "rgba(64, 36, 23, 0)");
      context.fillStyle = gradient;
      context.fillRect(0, 0, 64, 64);
    }
    return new CanvasTexture(canvas);
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, y, z]} renderOrder={1}>
      <planeGeometry args={[width, depth]} />
      <meshBasicMaterial map={texture} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}
