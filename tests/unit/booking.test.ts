import { describe, expect, it } from "vitest";
import { bookingMessage, bookingTimes } from "@/lib/booking";
import { getBranch } from "@/lib/menu";
import type { Branch } from "@/lib/types";

const avotrou = getBranch("avotrou");
if (!avotrou) throw new Error("missing sample branch");

const lateFriday: Branch = {
  ...avotrou,
  hours: { ...avotrou.hours, 5: ["18:00", "02:00"] },
  closedDates: ["2026-12-31"],
};

const utc = (iso: string) => new Date(`${iso}Z`);

describe("bookingTimes", () => {
  it("offers every half hour from opening to an hour before closing", () => {
    const times = bookingTimes(avotrou, "2026-12-23", utc("2026-12-22T10:00:00"));
    expect(times[0]).toBe(7 * 60);
    expect(times.at(-1)).toBe(22 * 60);
    expect(times).toHaveLength(31);
  });

  it("starts at least an hour from now on the same day", () => {
    const times = bookingTimes(avotrou, "2026-12-22", utc("2026-12-22T11:10:00"));
    expect(times[0]).toBe(13 * 60 + 30);
  });

  it("runs past midnight when the branch does", () => {
    const times = bookingTimes(lateFriday, "2026-12-25", utc("2026-12-22T10:00:00"));
    expect(times[0]).toBe(18 * 60);
    expect(times.at(-1)).toBe(25 * 60);
  });

  it("has no times on a closed date", () => {
    expect(bookingTimes(lateFriday, "2026-12-31", utc("2026-12-22T10:00:00"))).toEqual([]);
  });
});

describe("bookingMessage", () => {
  it("asks the branch to confirm, in French", () => {
    expect(
      bookingMessage(
        {
          branch: "avotrou",
          date: "2026-12-22",
          minutes: 20 * 60,
          people: 4,
          name: " Aïcha ",
          note: "Une chaise haute",
        },
        avotrou,
      ),
    ).toBe(
      [
        "Bonjour LYTE FOOD Avotrou,",
        "Je souhaite réserver une table pour 4 personnes",
        "le mardi 22 décembre à 20h00.",
        "Nom : Aïcha",
        "Note : Une chaise haute",
        "",
        "Merci de me confirmer par retour de message.",
      ].join("\n"),
    );
  });

  it("gives the real date for a table after midnight, and the singular for one", () => {
    const message = bookingMessage(
      {
        branch: "avotrou",
        date: "2026-12-25",
        minutes: 24 * 60 + 30,
        people: 1,
        name: "A",
        note: "",
      },
      lateFriday,
    );
    expect(message).toContain("pour 1 personne\nle samedi 26 décembre à 0h30.");
    expect(message).not.toContain("Note");
  });
});
