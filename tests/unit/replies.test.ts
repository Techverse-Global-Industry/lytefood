import { describe, expect, it } from "vitest";
import { staffReply } from "@/lib/orders/replies";
import { sampleOrder } from "../fixtures/orders";

const order = sampleOrder(1, {
  lines: [{ dish: "poisson-frit", options: ["Frites"], quantity: 2, unitPrice: 5000 }],
  total: 10000,
  customer: { name: 'Aïcha "Tata"', note: "Sans piment; bien cuit" },
});

describe("staffReply", () => {
  it("gives the four ready-made replies", () => {
    expect(staffReply("accepted", order)).toBe("Commande AV-7K3Q reçue, prête vers 12h45.");
    expect(staffReply("ready", order)).toBe("Votre commande AV-7K3Q est prête.");
    expect(staffReply("handed-over", order)).toBe("Merci, à bientôt !");
    expect(staffReply("cancelled", { ...order, reason: "Plus de poisson" })).toBe(
      "Commande AV-7K3Q annulée : Plus de poisson",
    );
  });
});
