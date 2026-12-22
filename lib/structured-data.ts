import type { Branch } from "./types";

const SCHEMA_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/**
 * Restaurant data for search engines. Only confirmed facts go in: hours and phone are left out
 * until LYTE confirms them, so search results never show a guess.
 */
export function restaurantData(branch: Branch, site: string, lang: "fr" | "en") {
  const hours = branch.hoursConfirmed
    ? Object.entries(branch.hours).flatMap(([day, span]) =>
        span
          ? [
              {
                "@type": "OpeningHoursSpecification",
                dayOfWeek: SCHEMA_DAYS[Number(day)],
                opens: span[0],
                closes: span[1],
              },
            ]
          : [],
      )
    : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: `LYTE FOOD ${branch.name}`,
    url: `${site}/${lang}/restaurants/${branch.slug}/`,
    hasMenu: `${site}/${lang}/menu/`,
    hasMap: branch.mapUrl,
    address: { "@type": "PostalAddress", addressLocality: branch.city, addressCountry: "BJ" },
    ...(branch.whatsapp && { telephone: `+${branch.whatsapp}` }),
    ...(hours && { openingHoursSpecification: hours }),
  };
}

/** Safe to put in a script tag: no "<" can close it early. */
export function jsonForScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
