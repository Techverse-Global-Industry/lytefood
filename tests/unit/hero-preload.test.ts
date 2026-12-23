import { describe, expect, it } from "vitest";
import { heroPreloadScript, heroPreloads } from "@/lib/hero-preload";

function run(pathname: string, moment: string) {
  const links: Record<string, string>[] = [];
  const document = {
    documentElement: { dataset: { moment } },
    createElement: () => {
      const attributes: Record<string, string> = {};
      return Object.assign(attributes, {
        setAttribute: (name: string, value: string) => {
          attributes[name] = value;
        },
      });
    },
    head: { appendChild: (link: Record<string, string>) => links.push(link) },
  };
  new Function("window", "document", heroPreloadScript(heroPreloads()))(
    { location: { pathname } },
    document,
  );
  return links;
}

describe("the hero photo preload", () => {
  it("asks for the photo of the moment first, with the sizes the photo uses", () => {
    const [link] = run("/fr/", "soir");
    expect(link?.rel).toBe("preload");
    expect(link?.fetchpriority).toBe("high");
    expect(link?.imagesrcset).toContain("soir-poulet-braise.jpg");
    expect(link?.imagesizes).toBe("(min-width: 1024px) 60vw, 100vw");
  });

  it("does nothing on other pages", () => {
    expect(run("/fr/menu/", "soir")).toEqual([]);
  });
});
