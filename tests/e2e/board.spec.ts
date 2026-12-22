import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { getBranch } from "../../lib/menu";
import { formatPrice } from "../../lib/money";
import { packOrder } from "../../lib/orders/link";
import { trialOrder } from "../../lib/orders/trial";
import { stubWhatsApp } from "./helpers";

const avotrou = getBranch("avotrou");
if (!avotrou) throw new Error("missing sample branch");

test("moves orders through every stage on the staff board", async ({ page, context }) => {
  await stubWhatsApp(context);
  const now = new Date();
  const accepted = { ...trialOrder(avotrou, 2, "Aïcha", now), id: "AV-2345" };
  const refused = { ...trialOrder(avotrou, 1, "Koffi", now), id: "AV-6789" };
  const late = {
    ...trialOrder(avotrou, 1, "Awa", now),
    id: "AV-ABCD",
    dueAt: new Date(now.getTime() - 10 * 60 * 1000).toISOString(),
  };
  const lateTampered = { ...late, total: late.total - 500 };

  for (const order of [accepted, refused, lateTampered]) {
    await page.goto(`/equipe/#${await packOrder(order)}`);
    await expect(page.getByText(`Commande ${order.id} ajoutée.`)).toBeVisible();
  }
  await page.goto(`/equipe/#${await packOrder(accepted)}`);
  await expect(page.getByText(`Commande ${accepted.id} déjà sur le tableau.`)).toBeVisible();

  const cardOf = (id: string) =>
    page.locator("article", { has: page.getByRole("heading", { name: id, exact: true }) });

  const lateCard = cardOf(late.id);
  await expect(lateCard.getByText("En retard")).toBeVisible();
  await expect(lateCard.getByText(`Prix du menu : ${formatPrice(late.total, "fr")}`)).toBeVisible();

  const first = cardOf(accepted.id);
  await first.getByRole("button", { name: "Accepter" }).click();
  await expect(
    first.getByText(/^Commande AV-2345 reçue, prête vers \d{1,2}h\d{2}\.$/),
  ).toBeVisible();
  await expect(first.getByText("En préparation", { exact: true })).toBeVisible();
  for (const box of await first.getByRole("checkbox").all()) await box.check();
  await first.getByRole("button", { name: "Prête", exact: true }).click();
  await expect(first.getByText("Votre commande AV-2345 est prête.")).toBeVisible();
  await first.getByRole("button", { name: "Remise au client" }).click();
  await page.getByText(/^Terminées \(1\)$/).click();
  await expect(first.getByText("Merci, à bientôt !")).toBeVisible();

  const second = cardOf(refused.id);
  await second.getByRole("button", { name: "Refuser" }).click();
  await second.getByLabel("Autre raison").check();
  await second.getByLabel("Précisez la raison").fill("Plus de poisson");
  await second.getByRole("button", { name: "Refuser la commande" }).click();
  await expect(second.getByText("Commande AV-6789 annulée : Plus de poisson")).toBeVisible();

  await page.getByText("Ajouter une commande au comptoir ou par téléphone").click();
  await page.getByLabel("Nom du client").fill("Comptoir");
  await page.getByRole("button", { name: "Ajouter le plat" }).click();
  await page.getByRole("button", { name: "Créer la commande" }).click();
  await expect(page.getByText(/^Commande AV-\w{4} ajoutée\.$/)).toBeVisible();

  await page.getByRole("button", { name: "Demande", exact: true }).click();
  const today = page.locator("section", {
    has: page.getByRole("heading", { name: "Aujourd’hui" }),
  });
  await expect(today.locator("dd").nth(0)).toHaveText("3");
  await expect(today.locator("dd").nth(3)).toHaveText("1");

  await page.getByRole("button", { name: "Commandes", exact: true }).click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Exporter en CSV" }).click(),
  ]);
  const csv = await readFile(await download.path(), "utf8");
  for (const id of [accepted.id, refused.id, late.id]) expect(csv).toContain(id);
  expect(csv).toContain("Plus de poisson");
});
