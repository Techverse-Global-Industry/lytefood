/**
 * Full: everything. Light: lower resolution, no steam or liquid movement.
 * Still: one photo per scene, for data saver, reduced motion, no WebGL or a failed load.
 */
export type QualityLevel = "full" | "light" | "still";

export type DeviceSignals = {
  webgl2: boolean;
  reducedMotion: boolean;
  saveData: boolean;
  coarsePointer: boolean;
};

/** Phones that drop below this many frames per second in the first two seconds get Light. */
export const LIGHT_BELOW_FPS = 40;

export const SAMPLE_SECONDS = 2;

export function startLevel(signals: DeviceSignals): "full" | "still" {
  return signals.webgl2 && !signals.reducedMotion && !signals.saveData ? "full" : "still";
}

export function levelAfterSampling(framesPerSecond: number): "full" | "light" {
  return framesPerSecond < LIGHT_BELOW_FPS ? "light" : "full";
}

/** Highest pixel ratio drawn: 1.5 on phones, 2 on desktop, 1 at the Light level. */
export function pixelRatioCap(coarsePointer: boolean, level: QualityLevel): number {
  if (level === "light") return 1;
  return coarsePointer ? 1.5 : 2;
}

function hasWebGL2(): boolean {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

type NetworkInformation = { saveData?: boolean };

export function readDeviceSignals(): DeviceSignals {
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  return {
    webgl2: hasWebGL2(),
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: connection?.saveData === true,
    coarsePointer: window.matchMedia("(pointer: coarse)").matches,
  };
}
