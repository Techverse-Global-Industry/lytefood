import { beninClock } from "./time";
import type { Moment } from "./types";

export const MOMENTS: Moment[] = ["matin", "midi", "gouter", "soir"];

/** Matin 6:00–11:00, Midi 11:00–15:00, Goûter 15:00–18:00, Soir 18:00–6:00, in Cotonou. */
export function momentAt(minutes: number): Moment {
  if (minutes >= 6 * 60 && minutes < 11 * 60) return "matin";
  if (minutes >= 11 * 60 && minutes < 15 * 60) return "midi";
  if (minutes >= 15 * 60 && minutes < 18 * 60) return "gouter";
  return "soir";
}

export function currentMoment(now: Date): Moment {
  return momentAt(beninClock(now).minutes);
}
