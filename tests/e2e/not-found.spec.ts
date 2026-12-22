import { expect, test } from "@playwright/test";

test("unknown addresses answer 404 with a way back", async ({ page }) => {
  for (const [path, title] of [
    ["/fr/menu/plat-inconnu/", "Page introuvable"],
    ["/en/menu/unknown-dish/", "Page not found"],
    ["/nulle-part/", "Page introuvable"],
  ] as const) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
    await expect(page.getByRole("heading", { name: title, level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /menu/i }).first()).toBeVisible();
  }
});
