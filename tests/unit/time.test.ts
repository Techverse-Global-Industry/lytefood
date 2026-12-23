import { describe, expect, it } from "vitest";
import { currentMoment, momentAt, momentScript } from "@/lib/moment";
import {
  addDays,
  beninClock,
  beninTime,
  dayName,
  daysBetween,
  formatClock,
  formatHourString,
} from "@/lib/time";

const utc = (iso: string) => new Date(`${iso}Z`);

describe("Cotonou time", () => {
  it("is one hour ahead of UTC and turns the date at local midnight", () => {
    expect(beninClock(utc("2026-12-22T23:30:00"))).toEqual({
      date: "2026-12-23",
      day: 3,
      minutes: 30,
    });
    expect(beninTime("2026-12-22", 7 * 60 + 30).toISOString()).toBe("2026-12-22T06:30:00.000Z");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("names the moment of the day", () => {
    expect(momentAt(5 * 60 + 59)).toBe("soir");
    expect(momentAt(6 * 60)).toBe("matin");
    expect(momentAt(11 * 60)).toBe("midi");
    expect(momentAt(15 * 60)).toBe("gouter");
    expect(momentAt(18 * 60)).toBe("soir");
    expect(currentMoment(utc("2026-12-22T11:30:00"))).toBe("midi");
  });

  it("names the same moment in the inline script the built pages run before React", () => {
    const run = new Function("Date", "document", momentScript());
    for (let minutes = 0; minutes < 24 * 60; minutes += 15) {
      const at = new Date(Date.UTC(2026, 11, 22, 0, minutes));
      const document = { documentElement: { dataset: {} as Record<string, string> } };
      run(
        class extends Date {
          constructor() {
            super(at.getTime());
          }
        },
        document,
      );
      expect(document.documentElement.dataset.moment, at.toISOString()).toBe(currentMoment(at));
    }
  });
});

describe("daysBetween and formatClock", () => {
  it("counts Cotonou days, not UTC days", () => {
    expect(daysBetween(utc("2026-12-22T22:30:00"), utc("2026-12-22T23:30:00"))).toBe(1);
    expect(daysBetween(utc("2026-12-22T08:00:00"), utc("2026-12-22T20:00:00"))).toBe(0);
  });

  it("writes the time the French or the English way", () => {
    expect(formatClock(utc("2026-12-22T11:45:00"), "fr")).toBe("12h45");
    expect(formatClock(utc("2026-12-22T08:05:00"), "en")).toBe("9:05");
  });
});

describe("dayName", () => {
  const words = { today: "aujourd’hui", tomorrow: "demain" };
  const now = utc("2026-12-22T10:00:00");

  it("says today, tomorrow, or the weekday", () => {
    expect(dayName(utc("2026-12-22T20:00:00"), now, "fr", words)).toBe("aujourd’hui");
    expect(dayName(utc("2026-12-23T06:00:00"), now, "fr", words)).toBe("demain");
    expect(dayName(utc("2026-12-25T06:00:00"), now, "fr", words)).toBe("vendredi");
    expect(dayName(utc("2026-12-25T06:00:00"), now, "en", words)).toBe("Friday");
  });
});

describe("formatHourString", () => {
  it("writes opening times the French or the English way", () => {
    expect(formatHourString("07:00", "fr")).toBe("7h00");
    expect(formatHourString("23:30", "en")).toBe("23:30");
  });
});
