import { Canvas, useFrame } from "@react-three/fiber";
import { type RefObject, Suspense, useRef, useState } from "react";
import type { Group } from "three";
import { pixelRatioCap } from "@/lib/quality";
import { CAMERA_FOV } from "@/lib/three/camera";
import { TABLETOP } from "@/lib/three/logo-poses";
import { ClayDish, DishModel } from "./dish-model";
import { FallbackBoundary } from "./fallback-boundary";
import { LogoTable } from "./logo-table";
import { OpeningDriver } from "./opening-driver";
import { SceneLight } from "./scene-light";
import { SoftShadow } from "./soft-shadow";

const FOND = "#eef2fa";
const BOARD = { width: 2.4, height: 0.08, depth: 1.15, colour: "#b98a5e" } as const;
const DISH_LENGTH = 2;
const DISH_Z = 0.12;
const FLOOR_Y = -1.97;

export type TableStageProps = {
  /** Served path of the dish model, or null to show a clay shape */
  modelUrl: string | null;
  coarsePointer: boolean;
  play: boolean;
  skip: RefObject<boolean>;
  onReady: () => void;
  onOpeningDone: () => void;
};

type DishProps = {
  modelUrl: string | null;
  fold: RefObject<number>;
  lift: RefObject<number>;
};

/** The dish on its board. It appears only once the table has folded, then drops into place. */
function Dish({ modelUrl, fold, lift }: DishProps) {
  const group = useRef<Group>(null);
  const clay = <ClayDish length={DISH_LENGTH} />;

  useFrame(() => {
    if (!group.current) return;
    group.current.visible = fold.current >= 1;
    group.current.position.y = TABLETOP.top + lift.current;
  });

  return (
    <group ref={group} position={[0, TABLETOP.top, DISH_Z]}>
      <mesh position-y={BOARD.height / 2}>
        <boxGeometry args={[BOARD.width, BOARD.height, BOARD.depth]} />
        <meshStandardMaterial color={BOARD.colour} roughness={0.8} />
      </mesh>
      <group position-y={BOARD.height}>
        {modelUrl ? (
          <FallbackBoundary fallback={clay}>
            <DishModel url={modelUrl} length={DISH_LENGTH} />
          </FallbackBoundary>
        ) : (
          clay
        )}
      </group>
    </group>
  );
}

function Scene({
  modelUrl,
  play,
  skip,
  onReady,
  onOpeningDone,
  onSample,
}: Omit<TableStageProps, "coarsePointer"> & { onSample: (level: "full" | "light") => void }) {
  const fold = useRef(play ? 0 : 1);
  const lift = useRef(0);

  return (
    <>
      <color attach="background" args={[FOND]} />
      <SceneLight />
      <LogoTable fold={fold} />
      <Dish modelUrl={modelUrl} fold={fold} lift={lift} />
      <SoftShadow width={2.9} depth={1.6} y={TABLETOP.top + 0.002} z={DISH_Z} opacity={0.35} />
      <SoftShadow width={5.2} depth={3.4} y={FLOOR_Y} opacity={0.3} />
      <OpeningDriver
        fold={fold}
        lift={lift}
        skip={skip}
        play={play}
        onFirstFrame={onReady}
        onDone={onOpeningDone}
        onSample={onSample}
      />
    </>
  );
}

/** The 3D table. Loaded on its own, after the page can already be read and used. */
export default function TableStage({ coarsePointer, ...props }: TableStageProps) {
  const [level, setLevel] = useState<"full" | "light">("full");

  return (
    <Canvas
      flat
      frameloop="demand"
      dpr={[1, pixelRatioCap(coarsePointer, level)]}
      camera={{ fov: CAMERA_FOV, near: 0.1, far: 60, position: [0, 0.8, 14] }}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
    >
      <Suspense fallback={null}>
        <Scene {...props} onSample={setLevel} />
      </Suspense>
    </Canvas>
  );
}
