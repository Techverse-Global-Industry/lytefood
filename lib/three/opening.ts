/**
 * The opening sequence, in seconds from the moment the 3D table appears:
 * the logo stands upright, folds into the table, the dish drops with one small bounce,
 * then the camera eases down to seated eye level and stops.
 */
export const OPENING = {
  foldStart: 0.6,
  foldEnd: 1.4,
  dropEnd: 1.8,
  cameraEnd: 2.4,
} as const;

/** The last few centimetres the dish falls, in table units. */
export const DROP_HEIGHT = 0.35;
const BOUNCE_HEIGHT = 0.04;
/** Share of the drop spent falling; the rest is the bounce. */
const FALL_SHARE = 0.6;

export type OpeningState = {
  /** 0 upright, 1 table */
  fold: number;
  /** Height of the dish above its resting place */
  lift: number;
  /** 0 framing the upright logo, 1 at seated eye level */
  camera: number;
  done: boolean;
};

export const OPENING_END: OpeningState = { fold: 1, lift: 0, camera: 1, done: true };

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function progress(seconds: number, start: number, end: number): number {
  return clamp01((seconds - start) / (end - start));
}

export function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/** Falls under gravity, then one small bounce, then rests at zero. */
export function dropLift(t: number): number {
  const p = clamp01(t);
  if (p < FALL_SHARE) return DROP_HEIGHT * (1 - (p / FALL_SHARE) ** 2);
  const q = (p - FALL_SHARE) / (1 - FALL_SHARE);
  return BOUNCE_HEIGHT * 4 * q * (1 - q);
}

export function openingAt(seconds: number): OpeningState {
  if (seconds >= OPENING.cameraEnd) return OPENING_END;
  return {
    fold: easeInOut(progress(seconds, OPENING.foldStart, OPENING.foldEnd)),
    lift:
      seconds < OPENING.foldEnd
        ? DROP_HEIGHT
        : dropLift(progress(seconds, OPENING.foldEnd, OPENING.dropEnd)),
    camera: easeInOut(progress(seconds, OPENING.dropEnd, OPENING.cameraEnd)),
    done: false,
  };
}
