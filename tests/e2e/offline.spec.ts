import { expect, test } from "@playwright/test";
import { dictionaries, dishName, fill, fillCart, langs, sendOrder, stubWhatsApp } from "./helpers";

for (const lang of langs) {
  test(`opens the menu, cart and past orders with the network off (${lang})`, async ({
    page,
    context,
  }) => {
    const t = dictionaries[lang];
    await stubWhatsApp(context);
    await fillCart(page, lang);
    const message = await sendOrder(page, lang, "Hors Ligne");
    const id = message.match(/Commande (AV-\w{4})/)?.[1] ?? "";

    await page.goto(`/${lang}/menu/`);
    await page.getByRole("button", { name: t.moments.midi, exact: true }).click();
    const rice = dishName("riz-au-gras-alloco", lang);
    await page.getByRole("button", { name: fill(t.menu.add, { dish: rice }) }).click();
    await page.goto(`/${lang}/mes-commandes/`);
    await expect(page.getByRole("heading", { name: id })).toBeVisible();
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await expect
      .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
      .toBe(true);

    await context.setOffline(true);

    await page.goto(`/${lang}/menu/`);
    await expect(page.getByRole("heading", { name: t.menu.title, level: 1 })).toBeVisible();
    await expect(
      page
        .getByRole("status")
        .filter({ hasText: new RegExp(t.offline.banner.split(" ·")[0] ?? "") }),
    ).toBeVisible();

    await page.goto(`/${lang}/commande/`);
    await expect(page.getByText(rice, { exact: true })).toBeVisible();
    await expect(page.getByText(t.offline.reconnect)).toBeVisible();
    await expect(page.getByRole("link", { name: t.whatsapp.open, exact: true })).toHaveCount(0);

    await page.goto(`/${lang}/mes-commandes/`);
    await expect(page.getByRole("heading", { name: id })).toBeVisible();

    await page.goto(`/${lang}/menu/mojito/`);
    await expect(page.getByRole("heading", { name: t.offline.title, level: 1 })).toBeVisible();

    await context.setOffline(false);
  });
}
