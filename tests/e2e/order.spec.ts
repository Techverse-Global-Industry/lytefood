import { expect, test } from "@playwright/test";
import { dictionaries, fillCart, langs, sendOrder, stubWhatsApp } from "./helpers";

for (const lang of langs) {
  test(`orders through WhatsApp and reaches the staff board (${lang})`, async ({
    page,
    context,
    browser,
  }) => {
    const t = dictionaries[lang];
    await stubWhatsApp(context);
    await fillCart(page, lang);

    const message = await sendOrder(page, lang, "Aïcha Test");
    expect(message).toContain("Bonjour LYTE FOOD Avotrou,");
    expect(message).toMatch(/Commande AV-[2-9A-HJKMNP-Z]{4}/);
    expect(message).toContain("1 x Riz au gras et alloco - 3\u202f500\u00a0FCFA");
    expect(message).toContain("2 x Poisson frit, Frites - 10\u202f000\u00a0FCFA");
    expect(message).toContain("Total estimé : 13\u202f500\u00a0FCFA");
    expect(message).toMatch(/Retrait à \d{1,2}h\d{2}/);
    expect(message).toContain("Nom : Aïcha Test");
    const id = message.match(/Commande (AV-\w{4})/)?.[1] ?? "";

    await page.goto(`/${lang}/mes-commandes/`);
    await expect(page.getByRole("heading", { name: id })).toBeVisible();
    await expect(page.getByText(t.orders.sent, { exact: true })).toBeVisible();

    const staffLink = message.split("Pour l’équipe : ")[1]?.trim() ?? "";
    const staff = await browser.newContext();
    const board = await staff.newPage();
    await board.goto(staffLink);
    await expect(board.getByRole("heading", { name: id })).toBeVisible();
    await expect(board.locator("article li")).toHaveCount(2);
    await staff.close();
  });
}
