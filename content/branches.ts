import type { Branch, OpeningHours } from "@/lib/types";

/**
 * Sample hours, the same at every branch, until LYTE confirms the real ones.
 * Public sources disagree, so the site marks them "à confirmer".
 */
const sampleDay: OpeningHours = ["07:00", "23:00"];

const sampleWeek: Branch["hours"] = {
  0: sampleDay,
  1: sampleDay,
  2: sampleDay,
  3: sampleDay,
  4: sampleDay,
  5: sampleDay,
  6: sampleDay,
};

function mapSearch(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export const branches: Branch[] = [
  {
    slug: "avotrou",
    code: "AV",
    name: "Avotrou",
    city: "Cotonou",
    whatsapp: "",
    mapUrl: mapSearch("LYTE FOOD Avotrou Cotonou"),
    hours: sampleWeek,
    hoursConfirmed: false,
    closedDates: [],
    delivery: true,
  },
  {
    slug: "jericho",
    code: "JE",
    name: "Jéricho",
    city: "Cotonou",
    whatsapp: "",
    mapUrl: mapSearch("LYTE FOOD Jéricho Cotonou"),
    hours: sampleWeek,
    hoursConfirmed: false,
    closedDates: [],
    delivery: true,
  },
  {
    slug: "sainte-rita",
    code: "SR",
    name: "Sainte Rita",
    city: "Cotonou",
    whatsapp: "",
    mapUrl: mapSearch("LYTE FOOD Sainte Rita Cotonou"),
    hours: sampleWeek,
    hoursConfirmed: false,
    closedDates: [],
    delivery: true,
  },
  {
    slug: "calavi",
    code: "CA",
    name: "Calavi",
    city: "Abomey-Calavi",
    whatsapp: "",
    mapUrl: mapSearch("LYTE FOOD Abomey-Calavi"),
    hours: sampleWeek,
    hoursConfirmed: false,
    closedDates: [],
    delivery: true,
  },
];
