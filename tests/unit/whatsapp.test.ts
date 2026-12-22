import { describe, expect, it } from "vitest";
import { getBranch } from "@/lib/menu";
import type { Order } from "@/lib/types";
import {
  followUpMessage,
  formatTime,
  helloMessage,
  orderMessage,
  recipientFor,
  replyUrl,
  whatsappUrl,
} from "@/lib/whatsapp";

const avotrou = getBranch("avotrou");
if (!avotrou) throw new Error("missing sample branch");

const order: Order = {
  id: "AV-7K3Q",
  branch: "avotrou",
  createdAt: "2026-12-22T11:05:00.000Z",
  dueAt: "2026-12-22T11:45:00.000Z",
  mode: "retrait",
  lines: [
    { dish: "poisson-frit", options: ["Alloco (plantain frit)"], quantity: 2, unitPrice: 5000 },
    { dish: "jus-ananas", options: [], quantity: 1, unitPrice: 1500 },
  ],
  total: 11500,
  customer: { name: "Aïcha" },
  stage: "nouvelle",
  sent: false,
};

const link = "https://exemple.test/equipe/#zABC";

describe("formatTime", () => {
  it("writes Cotonou time, one hour ahead of UTC", () => {
    expect(formatTime("2026-12-22T11:45:00.000Z")).toBe("12h45");
    expect(formatTime("2026-12-22T08:05:00.000Z")).toBe("9h05");
    expect(formatTime("2026-12-22T23:30:00.000Z")).toBe("0h30");
  });
});

describe("orderMessage", () => {
  it("follows the template from the brief", () => {
    expect(orderMessage(order, avotrou, link)).toBe(
      [
        "Bonjour LYTE FOOD Avotrou,",
        "Commande AV-7K3Q",
        "2 x Poisson frit, Alloco (plantain frit) - 10\u202f000\u00a0FCFA",
        "1 x Jus d’ananas frais - 1\u202f500\u00a0FCFA",
        "Total estimé : 11\u202f500\u00a0FCFA",
        "Retrait à 12h45, mardi 22 décembre",
        "Nom : Aïcha",
        "",
        "Pour l’équipe : https://exemple.test/equipe/#zABC",
      ].join("\n"),
    );
  });

  it("adds the area for deliveries, the note and the code", () => {
    const message = orderMessage(
      {
        ...order,
        mode: "livraison",
        customer: { name: "Aïcha", area: "Fidjrossè", note: "Sans piment" },
        coupon: "MIDI10",
      },
      avotrou,
      link,
    );
    expect(message).toContain("\nLivraison à 12h45, mardi 22 décembre, Fidjrossè\n");
    expect(message).toContain("\nNote : Sans piment\n");
    expect(message).toContain("\nCode promo : MIDI10\n");
  });

  it("names the day of an order for the next morning", () => {
    const tomorrow = {
      ...order,
      createdAt: "2026-12-22T21:50:00.000Z",
      dueAt: "2026-12-23T07:00:00.000Z",
    };
    expect(orderMessage(tomorrow, avotrou, link)).toContain(
      "\nRetrait à 8h00, mercredi 23 décembre\n",
    );
  });
});

describe("recipientFor", () => {
  it("sends every demo message to the test number, whatever the branch", () => {
    expect(recipientFor(avotrou, true, "+229 01 00 00 00 00")).toEqual({
      ok: true,
      number: "2290100000000",
    });
    expect(recipientFor({ ...avotrou, whatsapp: "2290199999999" }, true, "2290100000000")).toEqual({
      ok: true,
      number: "2290100000000",
    });
  });

  it("turns the button off when the demo number is missing", () => {
    expect(recipientFor(avotrou, true, undefined)).toEqual({
      ok: false,
      reason: "demo-number-missing",
    });
    expect(recipientFor(avotrou, true, "  ")).toEqual({ ok: false, reason: "demo-number-missing" });
  });

  it("uses the branch number after launch, and says when it is missing", () => {
    expect(recipientFor({ ...avotrou, whatsapp: "2290199999999" }, false, undefined)).toEqual({
      ok: true,
      number: "2290199999999",
    });
    expect(recipientFor(avotrou, false, "2290100000000")).toEqual({
      ok: false,
      reason: "branch-number-missing",
    });
  });
});

describe("whatsappUrl", () => {
  it("encodes the whole message, including the # of the staff link", () => {
    const url = whatsappUrl("2290100000000", "Ligne 1\nPour l’équipe : https://x.test/equipe/#zA");
    expect(url.startsWith("https://wa.me/2290100000000?text=")).toBe(true);
    expect(url).not.toContain("#");
    expect(decodeURIComponent(url.split("?text=")[1] ?? "")).toBe(
      "Ligne 1\nPour l’équipe : https://x.test/equipe/#zA",
    );
  });
});

describe("followUpMessage", () => {
  it("names the branch and the order", () => {
    expect(followUpMessage(order, avotrou)).toBe(
      "Bonjour LYTE FOOD Avotrou, à propos de ma commande AV-7K3Q : ",
    );
  });
});

describe("replyUrl", () => {
  it("sends demo replies to the test number, or nowhere without one", () => {
    expect(replyUrl("Merci", true, "2290100000000")).toBe("https://wa.me/2290100000000?text=Merci");
    expect(replyUrl("Merci", true, "")).toBeNull();
  });

  it("lets staff pick the customer's chat after launch", () => {
    expect(replyUrl("Merci, à bientôt !", false, undefined)).toBe(
      "https://wa.me/?text=Merci%2C%20%C3%A0%20bient%C3%B4t%20!",
    );
  });
});

describe("helloMessage", () => {
  it("greets the branch by name", () => {
    expect(helloMessage(avotrou)).toBe("Bonjour LYTE FOOD Avotrou, ");
  });
});
