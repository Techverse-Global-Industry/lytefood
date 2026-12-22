import { describe, expect, it } from "vitest";
import { currentMoment, momentAt } from "@/lib/moment";
import { addDays, beninClock, beninTime } from "@/lib/time";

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
});
