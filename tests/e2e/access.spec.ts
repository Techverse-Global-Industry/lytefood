import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { dictionaries, dishName, fill } from "./helpers";

const pages = [
  "/fr/",
  "/en/",
  "/fr/menu/",
  "/fr/menu/poisson-frit/",
  "/fr/menu/expresso/",
  "/fr/mes-commandes/",
  "/fr/reserver/",
  "/fr/restaurants/",
  "/fr/restaurants/calavi/",
  "/fr/evenements/",
  "/fr/confidentialite/",
  "/fr/hors-ligne/",
  "/equipe/",
  "/equipe/essai/",
];

async function seriousProblems(page: import("@playwright/test").Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  return results.violations
    .filter((violation) => violation.impact === "serious" || violation.impact === "critical")
    .map(
      (violation) =>
        `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(" | ")}`,
    );
}

for (const path of pages) {
  test(`has no serious access problems on ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForTimeout(500);
    expect(await seriousProblems(page)).toEqual([]);
  });
}

test("has no serious access problems at checkout with a dish in the cart", async ({ page }) => {
  const t = dictionaries.fr;
  await page.goto("/fr/menu/");
  await page.getByRole("button", { name: t.moments.midi, exact: true }).click();
  await page
    .getByRole("button", { name: fill(t.menu.add, { dish: dishName("riz-au-gras-alloco", "fr") }) })
    .click();
  await page.goto("/fr/commande/");
  await expect(page.getByText(dishName("riz-au-gras-alloco", "fr"), { exact: true })).toBeVisible();
  expect(await seriousProblems(page)).toEqual([]);
});
