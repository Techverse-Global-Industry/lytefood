import { Canvas, invalidate } from "@react-three/fiber";
import {
  type PointerEvent,
  type RefObject,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { getMedia } from "@/lib/media";
import { pixelRatioCap } from "@/lib/quality";
import { CAMERA_FOV } from "@/lib/three/camera";
import { TABLETOP } from "@/lib/three/logo-poses";
import { SCENES } from "@/lib/three/scenes";
import type { Moment } from "@/lib/types";
import { createDayClock, type DayClock } from "./day/day-clock";
import { Director } from "./day/director";
import { DishSlot, type Ingredient } from "./day/dish-slot";
import { TerraceLamps } from "./day/terrace-lamps";
import { preloadDish } from "./dish-model";
import { LogoTable } from "./logo-table";
import { SoftShadow } from "./soft-shadow";

const FLOOR_Y = -1.97;
/** Radians of turn per pixel dragged, and the most it turns either way */
const TURN_PER_PIXEL = 0.012;
const MAX_TURN = Math.PI;

export type TableStageProps = {
  moment: Moment;
  coarsePointer: boolean;
  play: boolean;
  skip: RefObject<boolean>;
  /** Whether the table is on screen */
  visible: RefObject<boolean>;
  onReady: () => void;
  onOpeningDone: () => void;
  onIngredient: (ingredient: Ingredient | null) => void;
};

function modelFile(moment: Moment): string | null {
  const key = SCENES[moment].dish.model;
  return key ? getMedia(key).file : null;
}

type SceneProps = Omit<TableStageProps, "coarsePointer" | "visible"> & {
  clock: RefObject<DayClock>;
  turning: RefObject<boolean>;
  lively: () => boolean;
  onSample: (level: "full" | "light") => void;
};

function Scene({
  moment,
  play,
  skip,
  clock,
  turning,
  lively,
  onReady,
  onOpeningDone,
  onIngredient,
  onSample,
}: SceneProps) {
  const fold = useRef(play ? 0 : 1);
  const [background] = useState(() => SCENES[moment].background);
  const [visited, setVisited] = useState<Moment[]>([moment]);

  useEffect(() => {
    setVisited((list) => (list.includes(moment) ? list : [...list, moment]));
  }, [moment]);

  // Once the first scene shows, load the other scenes' dishes while the visitor reads.
  const [first] = useState(moment);
  useEffect(() => {
    const id = window.setTimeout(() => {
      const all = ["matin", "midi", "gouter", "soir"] as const;
      for (const other of all) {
        const file = other === first ? null : modelFile(other);
        if (file) preloadDish(file);
      }
      setVisited((list) => [...list, ...all.filter((each) => !list.includes(each))]);
    }, 3000);
    return () => window.clearTimeout(id);
  }, [first]);

  return (
    <>
      <color attach="background" args={[background]} />
      <Director
        moment={moment}
        clock={clock}
        fold={fold}
        skip={skip}
        play={play}
        lively={lively}
        turning={turning}
        onFirstFrame={onReady}
        onDone={onOpeningDone}
        onSample={onSample}
      />
      <LogoTable fold={fold} />
      {visited.map((each, index) => (
        <DishSlot
          key={each}
          moment={each}
          clock={clock}
          modelUrl={modelFile(each)}
          waitForModel={index === 0}
          onIngredient={onIngredient}
        />
      ))}
      {visited.includes("soir") && <TerraceLamps clock={clock} />}
      <SoftShadow width={2.9} depth={1.6} y={TABLETOP.top + 0.002} z={0.12} opacity={0.3} />
      <SoftShadow width={5.2} depth={3.4} y={FLOOR_Y} opacity={0.3} />
    </>
  );
}

/**
 * The 3D table through the day. Loaded on its own, after the page can already be read and used.
 * Dragging sideways turns the dish; vertical swipes still scroll the page.
 */
export default function TableStage({ coarsePointer, visible, ...props }: TableStageProps) {
  const [level, setLevel] = useState<"full" | "light">("full");
  const levelRef = useRef(level);
  levelRef.current = level;
  const clock = useRef(createDayClock(props.moment));
  const turning = useRef(false);
  const drag = useRef<{ x: number; y: number; start: number } | null>(null);
  const lively = useCallback(() => visible.current && levelRef.current === "full", [visible]);

  const onPointerDown = (event: PointerEvent) => {
    drag.current = { x: event.clientX, y: event.clientY, start: clock.current.turn };
  };
  const onPointerMove = (event: PointerEvent) => {
    const start = drag.current;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!turning.current && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) turning.current = true;
    if (!turning.current) return;
    clock.current.turn = Math.max(-MAX_TURN, Math.min(MAX_TURN, start.start + dx * TURN_PER_PIXEL));
    invalidate();
  };
  const onPointerEnd = () => {
    drag.current = null;
    turning.current = false;
    invalidate();
  };

  return (
    <div
      className="h-full w-full"
      style={{ touchAction: "pan-y" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onPointerLeave={onPointerEnd}
    >
      <Canvas
        flat
        frameloop="demand"
        dpr={[1, pixelRatioCap(coarsePointer, level)]}
        camera={{ fov: CAMERA_FOV, near: 0.1, far: 60, position: [0, 0.8, 14] }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        onPointerMissed={() => props.onIngredient(null)}
      >
        <Suspense fallback={null}>
          <Scene {...props} clock={clock} turning={turning} lively={lively} onSample={setLevel} />
        </Suspense>
      </Canvas>
    </div>
  );
}
