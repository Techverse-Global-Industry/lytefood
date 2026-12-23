import { beninClock, OFFSET_MS } from "./time";
import type { Moment } from "./types";

export const MOMENTS: Moment[] = ["matin", "midi", "gouter", "soir"];

/** Minutes after midnight, in Cotonou, at which each moment starts. Soir runs past midnight. */
const STARTS = { matin: 6 * 60, midi: 11 * 60, gouter: 15 * 60, soir: 18 * 60 } as const;

/** Matin 6:00–11:00, Midi 11:00–15:00, Goûter 15:00–18:00, Soir 18:00–6:00, in Cotonou. */
export function momentAt(minutes: number): Moment {
  if (minutes >= STARTS.matin && minutes < STARTS.midi) return "matin";
  if (minutes >= STARTS.midi && minutes < STARTS.gouter) return "midi";
  if (minutes >= STARTS.gouter && minutes < STARTS.soir) return "gouter";
  return "soir";
}

export function currentMoment(now: Date): Moment {
  return momentAt(beninClock(now).minutes);
}

/**
 * A tiny inline script that writes the moment in Cotonou on `<html data-moment>` before the first
 * paint. Pages are built in advance, so this is how they show the photo of the right moment
 * without waiting for React. Without JavaScript, the page shows Midi.
 */
export function momentScript(): string {
  const offsetMinutes = OFFSET_MS / 60_000;
  return [
    "(function(){",
    "var d=new Date();",
    `var t=(((d.getUTCHours()*60+d.getUTCMinutes()+${offsetMinutes})%1440)+1440)%1440;`,
    "document.documentElement.dataset.moment=",
    `t>=${STARTS.matin}&&t<${STARTS.midi}?"matin":`,
    `t>=${STARTS.midi}&&t<${STARTS.gouter}?"midi":`,
    `t>=${STARTS.gouter}&&t<${STARTS.soir}?"gouter":"soir";`,
    "})();",
  ].join("");
}
