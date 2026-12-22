import { useLoader } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { Box3, type Mesh, MeshPhysicalMaterial, type Object3D, Vector3 } from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

type Props = {
  url: string;
  /** Longest side once placed, in table units */
  length: number;
  /** Called once with the placed model, to reach its parts */
  onLoaded?: (root: Object3D) => void;
  /** Turn applied before measuring, such as laying a fish on its side */
  rotation?: [number, number, number];
};

/**
 * Swaps "transmission" glass for plain see-through glass. Transmission draws the scene twice on
 * every frame, which phones cannot afford.
 */
function cheapGlass(root: Object3D): void {
  root.traverse((child) => {
    const mesh = child as Mesh;
    if (!mesh.isMesh || !(mesh.material instanceof MeshPhysicalMaterial)) return;
    if (mesh.material.transmission <= 0) return;
    const glass = mesh.material.clone();
    glass.transmission = 0;
    glass.transparent = true;
    glass.opacity = 0.35;
    glass.depthWrite = false;
    mesh.material = glass;
  });
}

function withMeshopt(loader: GLTFLoader): void {
  loader.setMeshoptDecoder(MeshoptDecoder);
}

/** Fetches and decodes a model ahead of time, so showing it later causes no stutter. */
export function preloadDish(url: string): void {
  useLoader.preload(GLTFLoader, url, withMeshopt);
}

/** A dish model, scaled to fit and resting on y = 0. */
export function DishModel({ url, length, onLoaded, rotation }: Props) {
  const gltf = useLoader(GLTFLoader, url, withMeshopt);

  const model = useMemo(() => {
    const scene = gltf.scene.clone(true);
    cheapGlass(scene);
    if (rotation) scene.rotation.set(...rotation);
    scene.updateMatrixWorld(true);
    const size = new Box3().setFromObject(scene).getSize(new Vector3());
    scene.scale.multiplyScalar(length / Math.max(size.x, size.z));
    scene.updateMatrixWorld(true);
    const box = new Box3().setFromObject(scene);
    const center = box.getCenter(new Vector3());
    scene.position.set(-center.x, -box.min.y, -center.z);
    return scene;
  }, [gltf, length, rotation]);

  useEffect(() => onLoaded?.(model), [model, onLoaded]);

  return <primitive object={model} />;
}

/** Plain clay shape shown when the dish model is missing or fails to load. */
export function ClayDish({ length }: { length: number }) {
  return (
    <mesh position-y={length * 0.09} scale={[length / 2, length * 0.09, length * 0.2]}>
      <sphereGeometry args={[1, 24, 12]} />
      <meshStandardMaterial color="#d9b99b" roughness={0.9} />
    </mesh>
  );
}
