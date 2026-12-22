import { useLoader } from "@react-three/fiber";
import { useMemo } from "react";
import { Box3, Vector3 } from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

type Props = {
  url: string;
  /** Longest side once placed, in table units */
  length: number;
};

/** A dish model, scaled to fit and resting on y = 0. */
export function DishModel({ url, length }: Props) {
  const gltf = useLoader(GLTFLoader, url, (loader) => {
    loader.setMeshoptDecoder(MeshoptDecoder);
  });

  const model = useMemo(() => {
    const scene = gltf.scene.clone(true);
    scene.updateMatrixWorld(true);
    const size = new Box3().setFromObject(scene).getSize(new Vector3());
    scene.scale.multiplyScalar(length / Math.max(size.x, size.z));
    scene.updateMatrixWorld(true);
    const box = new Box3().setFromObject(scene);
    const center = box.getCenter(new Vector3());
    scene.position.set(-center.x, -box.min.y, -center.z);
    return scene;
  }, [gltf, length]);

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
