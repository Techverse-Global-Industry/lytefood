import type { Locale } from "./i18n";
import { toMinutes } from "./time";
import type { Branch } from "./types";

export type WeekWords = {
  everyDay: string;
  and: string;
  through: string;
  closed: string;
  /** Such as "{from} à {to}" */
  range: string;
  /** Sunday first, as in Date.getDay() */
  days: string[];
};

/** Monday first, the way a week is read on a restaurant door */
const WEEK = [1, 2, 3, 4, 5, 6, 0];

/** "7h" or "7h30" in French; "7 am" or "7:30 pm" in English. */
export function shortHour(time: string, locale: Locale): string {
  const minutes = toMinutes(time) % (24 * 60);
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  if (locale === "fr") return minute ? `${hour}h${String(minute).padStart(2, "0")}` : `${hour}h`;
  const twelve = hour % 12 || 12;
  const suffix = hour < 12 ? "am" : "pm";
  return minute ? `${twelve}:${String(minute).padStart(2, "0")} ${suffix}` : `${twelve} ${suffix}`;
}

function capitalise(text: string): string {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}

/**
 * The week's hours in as few lines as possible: days with the same hours are grouped, such as
 * "Tous les jours, 7h à 23h", or "Lundi à vendredi, 7h à 23h" then "Dimanche, fermé".
 */
export function weekHours(hours: Branch["hours"], locale: Locale, words: WeekWords): string[] {
  const value = (day: number) => {
    const open = hours[day];
    return open
      ? words.range
          .replace("{from}", shortHour(open[0], locale))
          .replace("{to}", shortHour(open[1], locale))
      : words.closed;
  };
  const groups: { days: number[]; text: string }[] = [];
  for (const day of WEEK) {
    const text = value(day);
    const last = groups.at(-1);
    if (last && last.text === text) last.days.push(day);
    else groups.push({ days: [day], text });
  }
  return groups.map(({ days, text }) => {
    const first = words.days[days[0] ?? 0] ?? "";
    const end = words.days[days.at(-1) ?? 0] ?? "";
    const when =
      days.length === 7
        ? words.everyDay
        : days.length === 1
          ? first
          : days.length === 2
            ? `${first} ${words.and} ${end}`
            : `${first} ${words.through} ${end}`;
    return `${capitalise(when)}, ${text}`;
  });
}
