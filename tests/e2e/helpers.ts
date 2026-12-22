import { type BrowserContext, expect, type Page } from "@playwright/test";
import { dishes } from "../../content/dishes";
import { en } from "../../content/i18n/en";
import { type Dictionary, fr } from "../../content/i18n/fr";

export type Lang = "fr" | "en";

export const langs: Lang[] = ["fr", "en"];

export const dictionaries: Record<Lang, Dictionary> = { fr, en };

/** The fake test number the browser tests build with. */
export const TEST_NUMBER = "2290100000000";

export function dishName(slug: string, lang: Lang): string {
  const dish = dishes.find((candidate) => candidate.slug === slug);
  if (!dish) throw new Error(`Unknown dish ${slug}`);
  return dish.name[lang];
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}

export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Answers WhatsApp links locally, so tests never leave the machine. */
export async function stubWhatsApp(context: BrowserContext): Promise<void> {
  await context.route("https://wa.me/**", (route) =>
    route.fulfill({ status: 200, contentType: "text/plain", body: "WhatsApp" }),
  );
}

export function messageIn(href: string | null): string {
  if (!href) throw new Error("The WhatsApp link has no address");
  return new URL(href).searchParams.get("text") ?? "";
}

/** Taps the WhatsApp link like a visitor, and checks it opens the test number. */
export async function tapWhatsApp(page: Page, name: string): Promise<string> {
  const link = page.getByRole("link", { name, exact: true }).first();
  await expect(link).toBeVisible();
  const message = messageIn(await link.getAttribute("href"));
  const [popup] = await Promise.all([page.waitForEvent("popup"), link.click()]);
  expect(popup.url()).toContain(`wa.me/${TEST_NUMBER}`);
  await popup.close();
  return message;
}

/** Puts the rice from the menu and two fried fish with fries from the dish page in the cart. */
export async function fillCart(page: Page, lang: Lang): Promise<void> {
  const t = dictionaries[lang];
  await page.goto(`/${lang}/menu/`);
  await page.getByRole("button", { name: t.moments.midi, exact: true }).click();
  await page
    .getByRole("button", { name: fill(t.menu.add, { dish: dishName("riz-au-gras-alloco", lang) }) })
    .click();

  await page.goto(`/${lang}/menu/poisson-frit/`);
  await page.locator("label", { hasText: lang === "fr" ? /^Frites$/ : /^Fries$/ }).click();
  await page.getByRole("button", { name: t.dish.more }).click();
  await page
    .getByRole("button", { name: new RegExp(`^${escapeRegExp(t.dish.add.split(" ·")[0] ?? "")}`) })
    .click();
  await expect(page.getByText(t.dish.added)).toBeVisible();
  await page.getByRole("link", { name: t.dish.viewCart }).click();
  await expect(page).toHaveURL(new RegExp(`/${lang}/commande/$`));
}

/** From a filled cart: name, WhatsApp, then "Oui, envoyée". Returns the message. */
export async function sendOrder(page: Page, lang: Lang, customer: string): Promise<string> {
  const t = dictionaries[lang];
  await page.getByLabel(t.checkout.name).fill(customer);
  const message = await tapWhatsApp(page, t.whatsapp.open);
  await page.getByRole("button", { name: t.checkout.sentYes }).click();
  await expect(
    page.getByText(new RegExp(escapeRegExp(t.checkout.sentDone.split(" {id}")[0] ?? ""))),
  ).toBeVisible();
  return message;
}
