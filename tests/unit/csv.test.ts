import { describe, expect, it } from "vitest";
import { ordersCsv } from "@/lib/orders/csv";
import { sampleOrder } from "../fixtures/orders";

const order = sampleOrder(1, {
  lines: [{ dish: "poisson-frit", options: ["Frites"], quantity: 2, unitPrice: 5000 }],
  total: 10000,
  customer: { name: 'Aïcha "Tata"', note: "Sans piment; bien cuit" },
});

describe("ordersCsv", () => {
  const csv = ordersCsv([order, { ...order, id: "AV-2345", stage: "annulee", reason: "Fermé" }]);
  const rows = csv.replace("\uFEFF", "").trimEnd().split("\r\n");

  it("opens in Excel with French accents and semicolons", () => {
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(rows[0]?.split(";")).toHaveLength(13);
    expect(rows).toHaveLength(3);
  });

  it("writes Cotonou times and readable dishes, quoting what needs it", () => {
    expect(rows[1]).toBe(
      'AV-7K3Q;avotrou;2026-12-22 12:05;2026-12-22 12:45;retrait;nouvelle;"Aïcha ""Tata""";;"Sans piment; bien cuit";;2 x Poisson frit (Frites);10000;',
    );
    expect(
      rows[2]?.endsWith(
        ';annulee;"Aïcha ""Tata""";;"Sans piment; bien cuit";;2 x Poisson frit (Frites);10000;Fermé',
      ),
    ).toBe(true);
  });
});
