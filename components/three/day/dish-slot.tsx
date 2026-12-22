import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import {
  type ReactNode,
  type RefObject,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";
import {
  CanvasTexture,
  type Group,
  type Mesh,
  type Object3D,
  type Sprite,
  type SpriteMaterial,
} from "three";
import { TABLETOP } from "@/lib/three/logo-poses";
import { SCENES } from "@/lib/three/scenes";
import type { Moment } from "@/lib/types";
import { DishModel } from "../dish-model";
import { FallbackBoundary } from "../fallback-boundary";
import { type DayClock, entrance } from "./day-clock";

export type Ingredient = "fish" | "plantain" | "sauce";

type Props = {
  moment: Moment;
  clock: RefObject<DayClock>;
  modelUrl: string | null;
  /** Wait for the model before the scene shows, for the first scene */
  waitForModel: boolean;
  onIngredient: (ingredient: Ingredient) => void;
};

const DISH_Z = 0.12;
const BOUNCE = (t: number) =>
  t < 0.7 ? 1 - (t / 0.7) ** 2 : 0.08 * Math.sin(((t - 0.7) / 0.3) * Math.PI);

/** Base each dish sits on, and its height. */
const BASES: Record<Moment, { height: number; node: ReactNode }> = {
  matin: {
    height: 0.04,
    node: (
      <mesh position-y={0.02}>
        <cylinderGeometry args={[0.7, 0.66, 0.04, 40]} />
        <meshStandardMaterial color="#f7f3ec" roughness={0.4} />
      </mesh>
    ),
  },
  midi: {
    height: 0.08,
    node: (
      <mesh position-y={0.04}>
        <boxGeometry args={[2.4, 0.08, 1.15]} />
        <meshStandardMaterial color="#b98a5e" roughness={0.8} />
      </mesh>
    ),
  },
  gouter: {
    height: 0.03,
    node: (
      <mesh position-y={0.015}>
        <cylinderGeometry args={[0.45, 0.45, 0.03, 32]} />
        <meshStandardMaterial color="#9c6b43" roughness={0.8} />
      </mesh>
    ),
  },
  soir: {
    height: 0.04,
    node: (
      <mesh position-y={0.02}>
        <cylinderGeometry args={[0.62, 0.58, 0.04, 40]} />
        <meshStandardMaterial color="#f7f3ec" roughness={0.4} />
      </mesh>
    ),
  },
};

/** Plain clay shapes in place of a dish until its model is supplied. */
function Clay({ moment }: { moment: Moment }) {
  const clay = <meshStandardMaterial color="#d9b99b" roughness={0.9} />;
  switch (moment) {
    case "matin":
      return (
        <mesh position-y={0.2}>
          <cylinderGeometry args={[0.36, 0.3, 0.4, 32]} />
          {clay}
        </mesh>
      );
    case "midi":
      return (
        <mesh position-y={0.18} scale={[1, 0.18, 0.4]}>
          <sphereGeometry args={[1, 24, 12]} />
          {clay}
        </mesh>
      );
    case "gouter":
      return (
        <mesh position-y={0.4}>
          <cylinderGeometry args={[0.24, 0.2, 0.8, 32]} />
          <meshStandardMaterial color="#dfe8f2" transparent opacity={0.45} roughness={0.1} />
        </mesh>
      );
    case "soir":
      return (
        <group>
          <mesh position-y={0.22}>
            <cylinderGeometry args={[0.2, 0.17, 0.44, 32]} />
            <meshStandardMaterial color="#dfe8f2" transparent opacity={0.4} roughness={0.1} />
          </mesh>
          <mesh position-y={0.15}>
            <cylinderGeometry args={[0.18, 0.16, 0.28, 32]} />
            <meshStandardMaterial color="#f4a23b" roughness={0.3} />
          </mesh>
          <mesh position={[0.17, 0.42, 0]} rotation-z={0.4}>
            <boxGeometry args={[0.16, 0.1, 0.04]} />
            <meshStandardMaterial color="#f4b73b" roughness={0.6} />
          </mesh>
        </group>
      );
  }
}

/** A soft round puff, made once, for the morning steam. */
function useSteamTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const context = canvas.getContext("2d");
    if (context) {
      const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
      gradient.addColorStop(0, "rgba(255,255,255,0.9)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      context.fillStyle = gradient;
      context.fillRect(0, 0, 64, 64);
    }
    return new CanvasTexture(canvas);
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/** Matin: the coffee level rises, then steam drifts up while the scene is on screen. */
function MorningMoves({ clock }: { clock: RefObject<DayClock> }) {
  const coffee = useRef<Mesh>(null);
  const puffs = useRef<(Sprite | null)[]>([]);
  const texture = useSteamTexture();

  useFrame(() => {
    const c = clock.current;
    const fill = entrance(c, "matin", 0.2, 1.2);
    if (coffee.current) {
      coffee.current.position.y = 0.16 + 0.2 * fill;
      coffee.current.scale.setScalar(0.8 + 0.2 * fill);
    }
    puffs.current.forEach((puff, index) => {
      if (!puff) return;
      const phase = (c.now / 2.4 + index / 3) % 1;
      const showing = c.full && fill >= 1;
      puff.visible = showing;
      puff.position.set(Math.sin(phase * 6 + index) * 0.05, 0.45 + phase * 0.6, 0);
      puff.scale.setScalar(0.18 + phase * 0.25);
      (puff.material as SpriteMaterial).opacity = 0.5 * Math.sin(phase * Math.PI);
    });
  });

  return (
    <group>
      <mesh ref={coffee} rotation-x={-Math.PI / 2} position-y={0.16}>
        <circleGeometry args={[0.31, 32]} />
        <meshStandardMaterial color="#3b2416" roughness={0.25} />
      </mesh>
      {[0, 1, 2].map((index) => (
        <sprite
          key={index}
          ref={(sprite) => {
            puffs.current[index] = sprite;
          }}
          visible={false}
        >
          <spriteMaterial map={texture} transparent depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
}

/** Midi: sauce bowls slide in, plantain drops into place; both answer a tap. */
function MiddayMoves({
  clock,
  onIngredient,
}: {
  clock: RefObject<DayClock>;
  onIngredient: (ingredient: Ingredient) => void;
}) {
  const bowls = useRef<Group>(null);
  const pieces = useRef<(Mesh | null)[]>([]);
  const tap = (ingredient: Ingredient) => (event: ThreeEvent<MouseEvent>) => {
    if (event.delta > 8) return;
    event.stopPropagation();
    onIngredient(ingredient);
  };

  useFrame(() => {
    const c = clock.current;
    if (bowls.current) bowls.current.position.x = 1.6 * (1 - entrance(c, "midi", 0.1, 0.6));
    pieces.current.forEach((piece, index) => {
      if (!piece) return;
      const t = entrance(c, "midi", 0.5 + index * 0.12, 0.5);
      piece.position.y = 0.05 + 0.5 * BOUNCE(t);
      piece.visible = t > 0;
    });
  });

  return (
    <group>
      <group ref={bowls} position-x={1.6}>
        {[
          { z: -0.32, colour: "#b3261e" },
          { z: 0.32, colour: "#6a8f2a" },
        ].map((bowl) => (
          <group key={bowl.z} position={[0.98, 0.06, bowl.z]} onClick={tap("sauce")}>
            <mesh>
              <cylinderGeometry args={[0.17, 0.13, 0.12, 24]} />
              <meshStandardMaterial color="#f7f3ec" roughness={0.4} />
            </mesh>
            <mesh position-y={0.061} rotation-x={-Math.PI / 2}>
              <circleGeometry args={[0.15, 24]} />
              <meshStandardMaterial color={bowl.colour} roughness={0.3} />
            </mesh>
          </group>
        ))}
      </group>
      {[
        [-0.95, -0.3],
        [-0.75, 0.32],
        [-1.0, 0.12],
        [-0.8, -0.05],
      ].map(([x = 0, z = 0], index) => (
        <mesh
          key={`${x}-${z}`}
          ref={(mesh) => {
            pieces.current[index] = mesh;
          }}
          position={[x, 0.55, z]}
          rotation-y={index * 0.7}
          scale={[0.17, 0.05, 0.1]}
          visible={false}
          onClick={tap("plantain")}
        >
          <sphereGeometry args={[1, 16, 8]} />
          <meshStandardMaterial color="#c98a2e" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/** Goûter: the glass fills, then the ice turns slowly while the scene is on screen. */
function AfternoonMoves({
  clock,
  liquid,
}: {
  clock: RefObject<DayClock>;
  liquid: RefObject<Object3D | null>;
}) {
  const ice = useRef<Group>(null);
  useFrame(() => {
    const c = clock.current;
    const fill = entrance(c, "gouter", 0.2, 1.2);
    if (liquid.current) liquid.current.scale.y = 0.05 + 0.95 * fill;
    if (ice.current) {
      ice.current.visible = fill >= 1;
      if (c.full) ice.current.rotation.y = c.now * 0.6;
    }
  });
  return (
    <group ref={ice} position-y={0.72} visible={false}>
      {[0, 1, 2].map((index) => (
        <mesh
          key={index}
          position={[Math.cos(index * 2.1) * 0.08, index * 0.02, Math.sin(index * 2.1) * 0.08]}
          rotation={[index, index * 0.5, 0]}
        >
          <boxGeometry args={[0.09, 0.09, 0.09]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.55} roughness={0.05} />
        </mesh>
      ))}
    </group>
  );
}

/** The model's own liquid, rebased so it fills from the bottom of the glass. */
function findLiquid(root: Object3D): Object3D | null {
  let found: Mesh | null = null;
  root.traverse((child) => {
    const mesh = child as Mesh;
    if (!found && mesh.isMesh && /agua|water|liquid|tea/i.test(mesh.name)) found = mesh;
  });
  const liquid = found as Mesh | null;
  if (!liquid) return null;
  if (liquid.userData.rebased) return liquid;
  liquid.userData.rebased = true;
  liquid.geometry = liquid.geometry.clone();
  liquid.geometry.computeBoundingBox();
  const bottom = liquid.geometry.boundingBox?.min.y ?? 0;
  liquid.geometry.translate(0, -bottom, 0);
  liquid.position.y += bottom;
  return liquid;
}

/** One moment's dish: its base, the model or a clay shape, and its moves. */
export function DishSlot({ moment, clock, modelUrl, waitForModel, onIngredient }: Props) {
  const invalidate = useThree((state) => state.invalidate);
  const group = useRef<Group>(null);
  const liquid = useRef<Object3D | null>(null);
  /** Frames left to draw this dish at a tiny size, so its first real showing does not stutter */
  const warm = useRef(2);

  useEffect(() => {
    warm.current = 2;
    invalidate();
  }, [invalidate]);
  const spec = SCENES[moment].dish;
  const base = BASES[moment];

  useFrame(() => {
    const slot = group.current;
    if (!slot) return;
    const c = clock.current;
    const offset = c.slide[moment];
    const current = c.current === moment;
    if (!current && warm.current > 0 && Math.abs(offset) >= 2.6) {
      // Drawn once almost invisibly at the centre, which compiles its shaders and uploads its
      // textures while nobody is watching.
      warm.current -= 1;
      slot.visible = true;
      slot.scale.setScalar(0.001);
      slot.position.set(0, TABLETOP.top, DISH_Z);
      invalidate();
      return;
    }
    slot.scale.setScalar(1);
    slot.visible = Math.abs(offset) < 2.6;
    slot.position.x = offset;
    slot.position.y = TABLETOP.top + (current ? c.lift : 0);
    slot.rotation.y = current ? c.turn : 0;
  });

  const onLoaded = useCallback(
    (root: Object3D) => {
      if (moment === "gouter") liquid.current = findLiquid(root);
      warm.current = 2;
      invalidate();
    },
    [moment, invalidate],
  );

  const clay = <Clay moment={moment} />;
  const model = modelUrl ? (
    <DishModel url={modelUrl} length={spec.length} rotation={spec.rotation} onLoaded={onLoaded} />
  ) : (
    clay
  );

  return (
    <group ref={group} position={[99, TABLETOP.top, DISH_Z]} visible={false}>
      {base.node}
      <group position-y={base.height}>
        <FallbackBoundary fallback={clay}>
          {waitForModel ? model : <Suspense fallback={clay}>{model}</Suspense>}
        </FallbackBoundary>
        {moment === "midi" && modelUrl && (
          <mesh
            position-y={0.12}
            onClick={(event) => {
              if (event.delta > 8) return;
              event.stopPropagation();
              onIngredient("fish");
            }}
          >
            <boxGeometry args={[2, 0.24, 0.6]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        )}
        {moment === "matin" && <MorningMoves clock={clock} />}
        {moment === "midi" && <MiddayMoves clock={clock} onIngredient={onIngredient} />}
        {moment === "gouter" && <AfternoonMoves clock={clock} liquid={liquid} />}
      </group>
    </group>
  );
}
