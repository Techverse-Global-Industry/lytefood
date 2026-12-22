import { describe, expect, it } from "vitest";
import { quoteMessage } from "@/lib/events";
import { getBranch } from "@/lib/menu";

const jericho = getBranch("jericho");
if (!jericho) throw new Error("missing sample branch");

describe("quoteMessage", () => {
  it("asks the branch for a quote, in French", () => {
    expect(
      quoteMessage(
        {
          kind: "equipe",
          date: "2027-01-15",
          guests: 25,
          name: " Awa ",
          details: "Plats sans porc",
        },
        jericho,
      ),
    ).toBe(
      [
        "Bonjour LYTE FOOD Jéricho,",
        "Je souhaite un devis pour un repas d’équipe.",
        "Date : vendredi 15 janvier",
        "Nombre de personnes : 25",
        "Nom : Awa",
        "Précisions : Plats sans porc",
        "",
        "Merci de me répondre avec une proposition.",
      ].join("\n"),
    );
  });

  it("leaves out empty details and names catering", () => {
    const message = quoteMessage(
      { kind: "traiteur", date: "2027-01-15", guests: 80, name: "Awa", details: " " },
      jericho,
    );
    expect(message).toContain("un service traiteur pour un événement");
    expect(message).not.toContain("Précisions");
  });
});
