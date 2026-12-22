import { describe, expect, it } from "vitest";
import { cameraAt, fitDistance, seatedPose, uprightPose } from "@/lib/three/camera";
import { DROP_HEIGHT, dropLift, OPENING, OPENING_END, openingAt } from "@/lib/three/opening";

describe("opening sequence", () => {
  it("holds the upright logo with the dish raised before the fold", () => {
    expect(openingAt(0)).toEqual({ fold: 0, lift: DROP_HEIGHT, camera: 0, done: false });
    expect(openingAt(OPENING.foldStart).fold).toBe(0);
  });

  it("finishes folding as the dish starts to drop", () => {
    const state = openingAt(OPENING.foldEnd);
    expect(state.fold).toBe(1);
    expect(state.lift).toBe(DROP_HEIGHT);
    expect(state.camera).toBe(0);
  });

  it("lands the dish before the camera moves", () => {
    expect(openingAt(OPENING.dropEnd).lift).toBe(0);
    expect(openingAt(OPENING.dropEnd).camera).toBe(0);
  });

  it("stops at seated eye level after 2.4 seconds", () => {
    expect(openingAt(OPENING.cameraEnd)).toEqual(OPENING_END);
    expect(openingAt(10)).toEqual(OPENING_END);
    expect(openingAt(2.39).done).toBe(false);
  });

  it("bounces once, never through the table", () => {
    const heights = Array.from({ length: 201 }, (_, i) => dropLift(i / 200));
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(0);
    const rises = heights.filter((h, i) => i > 0 && h > (heights[i - 1] ?? 0)).length;
    expect(rises).toBeGreaterThan(0);
    const touches = heights.filter((h, i) => i > 0 && i < 200 && h === 0).length;
    expect(touches).toBeLessThanOrEqual(1);
    expect(heights[200]).toBe(0);
  });
});

describe("camera", () => {
  it("moves back on narrow screens so the whole logo fits", () => {
    expect(uprightPose(0.6).position[2]).toBeGreaterThan(uprightPose(1.6).position[2]);
    expect(fitDistance(4, 2, 30, 1)).toBeGreaterThan(fitDistance(2, 1, 30, 1));
  });

  it("ends lower than it starts, at seated eye level above the table", () => {
    const start = cameraAt(0, 1);
    const end = cameraAt(1, 1);
    expect(end).toEqual(seatedPose(1));
    expect(end.position[2]).toBeLessThan(start.position[2]);
    expect(end.position[1]).toBeGreaterThan(0.11);
  });
});
