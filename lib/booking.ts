import { openingPeriods } from "./hours";
import { beninClock, beninTime } from "./time";
import type { Branch } from "./types";
import { BENIN_TIME_ZONE, formatTime } from "./whatsapp";

export type Booking = {
  branch: string;
  /** "YYYY-MM-DD" in Cotonou */
  date: string;
  /** Minutes after midnight of that date; past 24 hours for tables after midnight */
  minutes: number;
  people: number;
  name: string;
  note: string;
};

export const MAX_PEOPLE = 20;
const STEP = 30;
/** Bookings start at least an hour from now and end an hour before closing. */
const MARGIN = 60;

/** Table times on a date, every half hour, within the opening that starts that day. */
export function bookingTimes(branch: Branch, date: string, now: Date): number[] {
  const dayStart = beninTime(date, 0).getTime();
  const earliest = now.getTime() + MARGIN * 60 * 1000;
  const times: number[] = [];
  for (const period of openingPeriods(branch, beninTime(date, 0), 1)) {
    if (beninClock(period.start).date !== date) continue;
    const first = (period.start.getTime() - dayStart) / 60000;
    const last = (period.end.getTime() - dayStart) / 60000 - MARGIN;
    for (let minutes = Math.ceil(first / STEP) * STEP; minutes <= last; minutes += STEP) {
      if (dayStart + minutes * 60000 >= earliest) times.push(minutes);
    }
  }
  return times;
}

const longDate = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: BENIN_TIME_ZONE,
});

/** The booking request, in French for the staff, who confirm by replying. */
export function bookingMessage(booking: Booking, branch: Branch): string {
  const at = beninTime(booking.date, booking.minutes);
  const people = booking.people === 1 ? "1 personne" : `${booking.people} personnes`;
  const note = booking.note.trim();
  return [
    `Bonjour LYTE FOOD ${branch.name},`,
    `Je souhaite réserver une table pour ${people}`,
    `le ${longDate.format(at)} à ${formatTime(at.toISOString())}.`,
    `Nom : ${booking.name.trim()}`,
    ...(note ? [`Note : ${note}`] : []),
    "",
    "Merci de me confirmer par retour de message.",
  ].join("\n");
}
