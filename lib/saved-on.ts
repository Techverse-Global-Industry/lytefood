import type { Locale } from "./i18n";
import { BENIN_TIME_ZONE } from "./time";

const formats: Record<Locale, Intl.DateTimeFormat> = {
  fr: new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    timeZone: BENIN_TIME_ZONE,
  }),
  en: new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    timeZone: BENIN_TIME_ZONE,
  }),
};

/** The day this version of the menu and prices was published. */
export function savedOn(locale: Locale): string {
  const built = process.env.NEXT_PUBLIC_BUILD_DATE;
  return built ? formats[locale].format(new Date(built)) : "";
}
