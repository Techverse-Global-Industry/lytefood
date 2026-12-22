import { describe, expect, it } from "vitest";
import { getBranch } from "@/lib/menu";
import { jsonForScript, restaurantData } from "@/lib/structured-data";

const avotrou = getBranch("avotrou");
if (!avotrou) throw new Error("missing sample branch");

describe("restaurantData", () => {
  it("gives the name, town, menu and map, and no guessed hours or phone", () => {
    const data = restaurantData(avotrou, "https://exemple.test", "fr");
    expect(data).toMatchObject({
      "@type": "Restaurant",
      name: "LYTE FOOD Avotrou",
      url: "https://exemple.test/fr/restaurants/avotrou/",
      hasMenu: "https://exemple.test/fr/menu/",
      address: { addressLocality: "Cotonou", addressCountry: "BJ" },
    });
    expect(data).not.toHaveProperty("openingHoursSpecification");
    expect(data).not.toHaveProperty("telephone");
  });

  it("adds hours and phone once LYTE confirms them", () => {
    const data = restaurantData(
      { ...avotrou, hoursConfirmed: true, whatsapp: "2290100000000" },
      "https://exemple.test",
      "en",
    );
    expect(data.telephone).toBe("+2290100000000");
    expect(data.openingHoursSpecification).toHaveLength(7);
    expect(data.openingHoursSpecification?.[0]).toEqual({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: "Sunday",
      opens: "07:00",
      closes: "23:00",
    });
  });
});

describe("jsonForScript", () => {
  it("cannot close the script tag it sits in", () => {
    expect(jsonForScript({ name: "</script><script>alert(1)</script>" })).not.toContain(
      "</script>",
    );
  });
});
