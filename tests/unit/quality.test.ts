import { describe, expect, it } from "vitest";
import { type DeviceSignals, levelAfterSampling, pixelRatioCap, startLevel } from "@/lib/quality";

describe("quality", () => {
  const capable: DeviceSignals = {
    webgl2: true,
    reducedMotion: false,
    saveData: false,
    coarsePointer: true,
  };

  it("starts at Full on a capable device", () => {
    expect(startLevel(capable)).toBe("full");
  });

  it.each([
    ["no WebGL 2", { webgl2: false }],
    ["reduced motion", { reducedMotion: true }],
    ["data saver", { saveData: true }],
  ])("falls back to Still with %s", (_name, change) => {
    expect(startLevel({ ...capable, ...change })).toBe("still");
  });

  it("drops to Light below 40 frames per second", () => {
    expect(levelAfterSampling(39.9)).toBe("light");
    expect(levelAfterSampling(40)).toBe("full");
  });

  it("caps the pixel ratio at 1.5 on phones, 2 on desktop and 1 at Light", () => {
    expect(pixelRatioCap(true, "full")).toBe(1.5);
    expect(pixelRatioCap(false, "full")).toBe(2);
    expect(pixelRatioCap(true, "light")).toBe(1);
  });
});
