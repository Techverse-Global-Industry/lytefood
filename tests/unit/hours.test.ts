import { describe, expect, it } from "vitest";
import { leadMinutes, openStatus, timeSlots } from "@/lib/hours";
import type { Branch } from "@/lib/types";

/** 22 December 2026 is a Tuesday. Fridays and Saturdays run past midnight; Sundays are closed. */
const branch: Branch = {
  slug: "essai",
  code: "ES",
  name: "Essai",
  city: "Cotonou",
  whatsapp: "",
  mapUrl: "https://example.test/",
  hours: {
    0: null,
    1: ["07:00", "23:00"],
    2: ["07:00", "23:00"],
    3: ["07:00", "23:00"],
    4: ["07:00", "23:00"],
    5: ["07:00", "02:00"],
    6: ["18:00", "02:00"],
  },
  hoursConfirmed: true,
  closedDates: ["2026-12-24"],
  delivery: true,
};

const utc = (iso: string) => new Date(`${iso}Z`);

describe("openStatus", () => {
  it("is open until the evening on a weekday", () => {
    expect(openStatus(branch, utc("2026-12-22T11:00:00"))).toEqual({
      open: true,
      closesAt: utc("2026-12-22T22:00:00"),
    });
  });

  it("stays open after midnight on Friday and Saturday nights", () => {
    expect(openStatus(branch, utc("2026-12-26T00:30:00"))).toEqual({
      open: true,
      closesAt: utc("2026-12-26T01:00:00"),
    });
    expect(openStatus(branch, utc("2026-12-27T00:00:00"))).toEqual({
      open: true,
      closesAt: utc("2026-12-27T01:00:00"),
    });
  });

  it("is closed on Sunday and gives Monday's opening", () => {
    expect(openStatus(branch, utc("2026-12-27T11:00:00"))).toEqual({
      open: false,
      opensAt: utc("2026-12-28T06:00:00"),
    });
  });

  it("skips a closed date", () => {
    expect(openStatus(branch, utc("2026-12-23T22:30:00"))).toEqual({
      open: false,
      opensAt: utc("2026-12-25T06:00:00"),
    });
  });
});

describe("timeSlots", () => {
  it("leaves the slowest dish's time and keeps to opening hours", () => {
    const slots = timeSlots(branch, utc("2026-12-22T11:02:00"), 25);
    expect(slots[0]).toEqual(utc("2026-12-22T11:30:00"));
    const today = slots.filter((slot) => slot < utc("2026-12-23T00:00:00"));
    expect(today.at(-1)).toEqual(utc("2026-12-22T21:45:00"));
    const tomorrow = slots.filter((slot) => slot >= utc("2026-12-23T00:00:00"));
    expect(tomorrow[0]).toEqual(utc("2026-12-23T06:30:00"));
    expect(slots.at(-1)?.getTime()).toBeLessThanOrEqual(utc("2026-12-23T11:02:00").getTime());
  });

  it("puts slots every 15 minutes, never while closed", () => {
    const slots = timeSlots(branch, utc("2026-12-22T11:02:00"), 25);
    for (const slot of slots) {
      expect(slot.getUTCMinutes() % 15).toBe(0);
      expect(openStatus(branch, slot).open).toBe(true);
    }
  });

  it("starts after opening plus preparation when ordering before opening", () => {
    expect(timeSlots(branch, utc("2026-12-22T04:00:00"), 10)[0]).toEqual(
      utc("2026-12-22T06:15:00"),
    );
  });

  it("runs past midnight on Friday night", () => {
    const slots = timeSlots(branch, utc("2026-12-25T22:00:00"), 10);
    expect(slots).toContainEqual(utc("2026-12-26T00:30:00"));
    expect(slots).not.toContainEqual(utc("2026-12-26T01:00:00"));
  });

  it("has nothing on a closed Sunday morning until Monday", () => {
    const slots = timeSlots(branch, utc("2026-12-27T08:00:00"), 10);
    expect(slots[0]).toEqual(utc("2026-12-28T06:15:00"));
  });
});

describe("leadMinutes", () => {
  it("waits for the slowest dish and adds the ride for deliveries", () => {
    expect(leadMinutes([25, 5], "retrait")).toBe(25);
    expect(leadMinutes([], "retrait")).toBe(10);
    expect(leadMinutes([25], "livraison")).toBe(45);
  });
});
