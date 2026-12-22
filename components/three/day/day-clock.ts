import type { Moment } from "@/lib/types";

/**
 * Shared, frame-by-frame state of the 3D day. The director writes it first in every frame; the
 * dishes, lamps and moving parts read it. Kept in a ref so nothing re-renders while it moves.
 */
export type DayClock = {
  /** Seconds, from performance.now */
  now: number;
  /** The scene on show or arriving */
  current: Moment;
  /** Horizontal offset of each scene's dish: 0 on the table, off the edge otherwise */
  slide: Record<Moment, number>;
  /** When each scene last finished arriving, for its entrance moves */
  enteredAt: Record<Moment, number | null>;
  /** Height of the dish above the table during the opening drop */
  lift: number;
  /** Turn of the dish under the visitor's finger, in radians */
  turn: number;
  /** Whether moves that never stop (steam, ice) may play: Full level and on screen */
  full: boolean;
};

export function createDayClock(current: Moment): DayClock {
  const hidden = 99;
  return {
    now: 0,
    current,
    slide: { matin: hidden, midi: hidden, gouter: hidden, soir: hidden, [current]: 0 },
    enteredAt: { matin: null, midi: null, gouter: null, soir: null },
    lift: 0,
    turn: 0,
    full: true,
  };
}

/** Progress of an entrance move that starts `delay` seconds after the scene arrives. */
export function entrance(clock: DayClock, moment: Moment, delay: number, duration: number): number {
  const entered = clock.enteredAt[moment];
  if (entered === null) return 0;
  return Math.min(1, Math.max(0, (clock.now - entered - delay) / duration));
}
