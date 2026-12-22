import { expect, test } from "@playwright/test";
import {
  dictionaries,
  dishName,
  fillCart,
  langs,
  messageIn,
  sendOrder,
  stubWhatsApp,
} from "./helpers";

for (const lang of langs) {
  test(`orders the same meal again in one tap (${lang})`, async ({ page, context }) => {
    const t = dictionaries[lang];
    await stubWhatsApp(context);
    await fillCart(page, lang);
    await sendOrder(page, lang, "Koffi Test");

    await page.goto(`/${lang}/mes-commandes/`);
    await page.getByRole("button", { name: t.orders.orderAgain }).click();
    await expect(page).toHaveURL(new RegExp(`/${lang}/commande/$`));
    await expect(
      page.getByText(dishName("riz-au-gras-alloco", lang), { exact: true }),
    ).toBeVisible();
    await expect(page.getByText(dishName("poisson-frit", lang), { exact: true })).toBeVisible();

    const link = page.getByRole("link", { name: t.whatsapp.open, exact: true });
    const message = messageIn(await link.getAttribute("href"));
    expect(message).toContain("2 x Poisson frit, Frites - 10\u202f000\u00a0FCFA");
    expect(message).toContain("Nom : Koffi Test");
  });
}
