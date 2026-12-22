import type { Moment } from "@/lib/types";
import { type CameraPose, fitDistance } from "./camera";
import type { Vec3 } from "./logo-poses";

/** What the table looks like at one moment of the day. */
export type SceneSpec = {
  /** Page background, the brand's fond tinted for the hour */
  background: string;
  sun: { position: Vec3; color: string; intensity: number };
  sky: { top: string; ground: string; intensity: number };
  camera: (aspect: number) => CameraPose;
  /** The dish on the table: a model, or a clay shape until one is supplied */
  dish: {
    model: string | null;
    clay: "cup" | "fish" | "glass" | "cocktail";
    length: number;
    /** Turn of the model before it is placed, such as a fish laid on its side */
    rotation?: [number, number, number];
  };
  /** Moves that keep going while the scene is shown, only at the Full level */
  continuous: boolean;
};

const FOV = 30;

export const SCENES: Record<Moment, SceneSpec> = {
  matin: {
    background: "#f3f1ea",
    sun: { position: [-6, 3, 2], color: "#fff4dc", intensity: 2.2 },
    sky: { top: "#fdf6e8", ground: "#d6c7b3", intensity: 1.1 },
    // Close and low, beside the cup.
    camera: (aspect) => {
      const distance = fitDistance(2.6, 1.6, FOV, aspect);
      return { position: [1.2, 0.9, distance * 0.9], target: [0, 0.3, 0.1] };
    },
    dish: { model: "model.tasse", clay: "cup", length: 1 },
    continuous: true,
  },
  midi: {
    background: "#eef2fa",
    sun: { position: [1, 9, 1], color: "#ffffff", intensity: 2.3 },
    sky: { top: "#ffffff", ground: "#d9c7b4", intensity: 1.3 },
    // Straight above the board.
    camera: (aspect) => {
      const distance = fitDistance(3.6, 2.4, FOV, aspect);
      return { position: [0, distance, 0.25], target: [0, 0, 0.1] };
    },
    dish: { model: "model.poisson", clay: "fish", length: 2, rotation: [Math.PI / 2, 0, 0] },
    continuous: false,
  },
  gouter: {
    background: "#f6efe4",
    sun: { position: [6, 2.5, 3], color: "#ffd9a8", intensity: 2 },
    sky: { top: "#ffefd9", ground: "#c9a57e", intensity: 1 },
    // At 45 degrees; the quarter circle is played by the scene.
    camera: (aspect) => {
      const distance = fitDistance(3, 2.2, FOV, aspect);
      return {
        position: [distance * 0.62, distance * 0.62, distance * 0.48],
        target: [0, 0.35, 0],
      };
    },
    dish: { model: "model.verre-the", clay: "glass", length: 0.8 },
    continuous: true,
  },
  soir: {
    background: "#c9d1ea",
    sun: { position: [-3, 5, -4], color: "#9fb2e6", intensity: 0.9 },
    sky: { top: "#5d74b8", ground: "#2b2440", intensity: 1 },
    // Pulled back to show the table and the terrace lamps.
    camera: (aspect) => {
      const distance = fitDistance(8.5, 5, FOV, aspect);
      return { position: [0, 2.4, distance], target: [0, 0.2, 0] };
    },
    dish: { model: null, clay: "cocktail", length: 0.7 },
    continuous: false,
  },
};

/** The order scenes come in, starting from the given one: 12:30 gives Midi, Goûter, Soir, Matin. */
export function dayFrom(start: Moment): Moment[] {
  const order: Moment[] = ["matin", "midi", "gouter", "soir"];
  const index = order.indexOf(start);
  return [...order.slice(index), ...order.slice(0, index)];
}

/** How long a change of scene takes, in seconds. */
export const SCENE_CHANGE_SECONDS = 1.1;

/**
 * A change of scene: the old dish slides off the table edge, then the new one slides on, like a
 * waiter clearing a place. The camera and light move across the whole change.
 */
export function sceneChange(seconds: number): {
  outgoing: number;
  incoming: number;
  blend: number;
} {
  const t = Math.min(1, Math.max(0, seconds / SCENE_CHANGE_SECONDS));
  const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
  return {
    outgoing: ease(Math.min(1, t / 0.45)),
    incoming: 1 - ease(Math.max(0, (t - 0.4) / 0.6)),
    blend: ease(t),
  };
}

/** Distance the dishes travel to clear the table edge. */
export const SLIDE_DISTANCE = 3.4;
