import { describe, expect, it } from "vitest";
import type { Branch } from "@/lib/types";
import { shortHour, type WeekWords, weekHours } from "@/lib/week-hours";

const fr: WeekWords = {
  everyDay: "tous les jours",
  and: "et",
  through: "à",
  closed: "fermé",
  range: "{from} à {to}",
  days: ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"],
};

const same: [string, string] = ["07:00", "23:00"];
const everyDay: Branch["hours"] = { 0: same, 1: same, 2: same, 3: same, 4: same, 5: same, 6: same };

describe("shortHour", () => {
  it("writes hours the way each language says them", () => {
    expect(shortHour("07:00", "fr")).toBe("7h");
    expect(shortHour("18:30", "fr")).toBe("18h30");
    expect(shortHour("07:00", "en")).toBe("7 am");
    expect(shortHour("23:00", "en")).toBe("11 pm");
    expect(shortHour("12:15", "en")).toBe("12:15 pm");
    expect(shortHour("00:00", "en")).toBe("12 am");
  });
});

describe("weekHours", () => {
  it("says it once when every day is the same", () => {
    expect(weekHours(everyDay, "fr", fr)).toEqual(["Tous les jours, 7h à 23h"]);
  });

  it("groups the days that share their hours, Monday first", () => {
    const late: [string, string] = ["08:00", "01:00"];
    expect(weekHours({ ...everyDay, 6: late, 0: late }, "fr", fr)).toEqual([
      "Lundi à vendredi, 7h à 23h",
      "Samedi et dimanche, 8h à 1h",
    ]);
  });

  it("names a closed day", () => {
    expect(weekHours({ ...everyDay, 0: null }, "fr", fr)).toEqual([
      "Lundi à samedi, 7h à 23h",
      "Dimanche, fermé",
    ]);
  });
});
