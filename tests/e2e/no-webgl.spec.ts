import { expect, test } from "@playwright/test";
import { dictionaries, fillCart, langs, sendOrder, stubWhatsApp } from "./helpers";

test.use({ launchOptions: { args: ["--disable-webgl", "--disable-webgl2", "--disable-3d-apis"] } });

for (const lang of langs) {
  test(`shows stills and still takes a full order without WebGL (${lang})`, async ({
    page,
    context,
  }) => {
    const t = dictionaries[lang];
    await stubWhatsApp(context);
    await page.goto(`/${lang}/`);
    expect(
      await page.evaluate(() => Boolean(document.createElement("canvas").getContext("webgl2"))),
    ).toBe(false);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.waitForTimeout(2500);
    await expect(page.locator("canvas")).toHaveCount(0);
    // The hero holds one photo per moment of the day and shows only the current one
    await expect(page.locator("main img").filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: t.home.menuButton }).first()).toBeVisible();

    await fillCart(page, lang);
    const message = await sendOrder(page, lang, "Sans 3D");
    expect(message).toContain("Nom : Sans 3D");
  });
}
