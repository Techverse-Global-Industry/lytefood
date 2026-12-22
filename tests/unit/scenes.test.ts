import { describe, expect, it } from "vitest";
import { getMedia } from "@/lib/media";
import { TABLETOP } from "@/lib/three/logo-poses";
import { dayFrom, SCENES, sceneChange } from "@/lib/three/scenes";
import type { Moment } from "@/lib/types";

const moments: Moment[] = ["matin", "midi", "gouter", "soir"];

describe("scenes", () => {
  it("keep every camera above the tabletop and looking at it", () => {
    for (const moment of moments) {
      for (const aspect of [0.6, 1, 1.8]) {
        const { position, target } = SCENES[moment].camera(aspect);
        expect(position[1], moment).toBeGreaterThan(TABLETOP.top);
        expect(Math.abs(target[0]), moment).toBeLessThan(TABLETOP.width / 2);
      }
    }
  });

  it("look straight down at midday and pull back furthest in the evening", () => {
    const midi = SCENES.midi.camera(1);
    expect(midi.position[1]).toBeGreaterThan(Math.abs(midi.position[2]) * 4);
    const distance = (moment: Moment) => {
      const { position, target } = SCENES[moment].camera(1);
      return Math.hypot(...position.map((value, index) => value - (target[index] ?? 0)));
    };
    for (const moment of ["matin", "midi", "gouter"] as const) {
      expect(distance("soir")).toBeGreaterThan(distance(moment));
    }
  });

  it("use model slots that exist", () => {
    for (const moment of moments) {
      const key = SCENES[moment].dish.model;
      if (key) expect(getMedia(key).kind).toBe("model");
    }
  });
});

describe("dayFrom", () => {
  it("starts with the current moment, then follows the day", () => {
    expect(dayFrom("midi")).toEqual(["midi", "gouter", "soir", "matin"]);
    expect(dayFrom("matin")).toEqual(["matin", "midi", "gouter", "soir"]);
    expect(dayFrom("soir")).toEqual(["soir", "matin", "midi", "gouter"]);
  });
});

describe("sceneChange", () => {
  it("clears the old dish before the new one finishes arriving", () => {
    expect(sceneChange(0)).toEqual({ outgoing: 0, incoming: 1, blend: 0 });
    const middle = sceneChange(0.5);
    expect(middle.outgoing).toBe(1);
    expect(middle.incoming).toBeGreaterThan(0);
    expect(sceneChange(1.1)).toEqual({ outgoing: 1, incoming: 0, blend: 1 });
    expect(sceneChange(5)).toEqual({ outgoing: 1, incoming: 0, blend: 1 });
  });
});
