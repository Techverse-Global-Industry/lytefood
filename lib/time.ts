/**
 * Cotonou wall-clock time. Benin stays on UTC+1 all year, so a fixed offset is exact and
 * every phone computes the same hours, whatever its own time zone.
 */
export const BENIN_TIME_ZONE = "Africa/Porto-Novo";

export const OFFSET_MS = 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export type BeninClock = {
  /** "YYYY-MM-DD" in Cotonou */
  date: string;
  /** 0 for Sunday to 6 for Saturday */
  day: number;
  /** Minutes since midnight in Cotonou */
  minutes: number;
};

export function beninClock(at: Date): BeninClock {
  const local = new Date(at.getTime() + OFFSET_MS);
  return {
    date: local.toISOString().slice(0, 10),
    day: local.getUTCDay(),
    minutes: local.getUTCHours() * 60 + local.getUTCMinutes(),
  };
}

/** The moment a Cotonou date and time happen. Minutes may run past 24 hours. */
export function beninTime(date: string, minutes: number): Date {
  return new Date(Date.parse(`${date}T00:00:00.000Z`) - OFFSET_MS + minutes * 60 * 1000);
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00.000Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

export function dayOfWeek(date: string): number {
  return new Date(`${date}T00:00:00.000Z`).getUTCDay();
}

/** "07:30" to 450 */
export function toMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** Whole days from one Cotonou date to another: 0 for the same day, 1 for the next. */
export function daysBetween(from: Date, to: Date): number {
  const a = Date.parse(`${beninClock(from).date}T00:00:00.000Z`);
  const b = Date.parse(`${beninClock(to).date}T00:00:00.000Z`);
  return Math.round((b - a) / DAY_MS);
}

/** "12h45" in French, "12:45" in English, in Cotonou time. */
export function formatClock(at: Date, locale: "fr" | "en"): string {
  const { minutes } = beninClock(at);
  const hour = Math.floor(minutes / 60);
  const minute = String(minutes % 60).padStart(2, "0");
  return locale === "fr" ? `${hour}h${minute}` : `${hour}:${minute}`;
}

const weekdays = {
  fr: new Intl.DateTimeFormat("fr-FR", { weekday: "long", timeZone: BENIN_TIME_ZONE }),
  en: new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: BENIN_TIME_ZONE }),
};

const longDate = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: BENIN_TIME_ZONE,
});

/**
 * "mardi 22 décembre" in Cotonou, for messages to the staff. A full date stays right however
 * late the message is read, where "demain" would not.
 */
export function formatLongDate(at: Date): string {
  return longDate.format(at);
}

/** "aujourd’hui", "demain", or the weekday, relative to now in Cotonou. */
export function dayName(
  target: Date,
  now: Date,
  locale: "fr" | "en",
  words: { today: string; tomorrow: string },
): string {
  const days = daysBetween(now, target);
  if (days === 0) return words.today;
  if (days === 1) return words.tomorrow;
  return weekdays[locale].format(target);
}

/** An opening time from the content files, "07:00", written "7h00" in French and "7:00" in English. */
export function formatHourString(time: string, locale: "fr" | "en"): string {
  const minutes = toMinutes(time);
  const hour = Math.floor(minutes / 60);
  const minute = String(minutes % 60).padStart(2, "0");
  return locale === "fr" ? `${hour}h${minute}` : `${hour}:${minute}`;
}
