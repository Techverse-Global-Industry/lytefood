import { expect, test } from "@playwright/test";
import { dictionaries, fillCart, sendOrder, stubWhatsApp } from "./helpers";

test("offers to install the app after a first order, though the browser offered it on arrival", async ({
  page,
  context,
}) => {
  const t = dictionaries.fr;
  // Chrome offers installation once, early, as a page loads: long before the order is sent
  await page.addInitScript(() => {
    window.addEventListener("DOMContentLoaded", () => {
      const offer = new Event("beforeinstallprompt", { cancelable: true });
      Object.assign(offer, {
        prompt: async () => {},
        userChoice: Promise.resolve({ outcome: "dismissed" }),
      });
      window.dispatchEvent(offer);
    });
  });
  await stubWhatsApp(context);
  await fillCart(page, "fr");
  await sendOrder(page, "fr", "Installation");
  await expect(page.getByRole("button", { name: t.app.install, exact: true })).toBeVisible();
});
