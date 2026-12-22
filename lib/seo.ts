import type { Metadata } from "next";
import type { Locale } from "./i18n";

/**
 * Links a page to its French and English versions, and names its own address. `path` is what
 * follows the language, such as "menu/" or "" for the home page.
 */
export function alternates(lang: Locale, path: string): Metadata["alternates"] {
  return {
    canonical: `/${lang}/${path}`,
    languages: { fr: `/fr/${path}`, en: `/en/${path}`, "x-default": `/fr/${path}` },
  };
}
