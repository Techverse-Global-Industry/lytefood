import { expect, test } from "@playwright/test";
import { dictionaries, langs, stubWhatsApp, tapWhatsApp } from "./helpers";

/** Tomorrow's date in Cotonou, which is UTC+1 all year. */
function tomorrowInCotonou(): string {
  const local = new Date(Date.now() + 60 * 60 * 1000 + 24 * 60 * 60 * 1000);
  return local.toISOString().slice(0, 10);
}

for (const lang of langs) {
  test(`books a table by WhatsApp (${lang})`, async ({ page, context }) => {
    const t = dictionaries[lang];
    await stubWhatsApp(context);
    await page.goto(`/${lang}/reserver/`);

    await page.getByLabel(t.branch.label).selectOption("jericho");
    await page.getByLabel(t.booking.date).fill(tomorrowInCotonou());
    await page
      .getByLabel(t.booking.time)
      .selectOption({ label: lang === "fr" ? "20h00" : "20:00" });
    await page.getByRole("button", { name: t.dish.more }).click();
    await page.getByRole("button", { name: t.dish.more }).click();
    await page.getByLabel(t.booking.name).fill("Awa Test");

    const message = await tapWhatsApp(page, t.whatsapp.open);
    expect(message).toContain("Bonjour LYTE FOOD Jéricho,");
    expect(message).toContain("Je souhaite réserver une table pour 4 personnes");
    expect(message).toMatch(/le \w+ \d{1,2} \S+ à 20h00\./);
    expect(message).toContain("Nom : Awa Test");
    expect(message).toContain("Merci de me confirmer par retour de message.");
  });
}
