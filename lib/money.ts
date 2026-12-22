import type { Locale } from "./i18n";

const formats: Record<Locale, Intl.NumberFormat> = {
  fr: new Intl.NumberFormat("fr-FR"),
  en: new Intl.NumberFormat("en-US"),
};

/** Whole FCFA, such as "5 000 FCFA" in French and "5,000 FCFA" in English. */
export function formatPrice(amount: number, locale: Locale): string {
  return `${formats[locale].format(amount)}\u00a0FCFA`;
}
