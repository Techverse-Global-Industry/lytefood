import { describe, expect, it } from "vitest";
import { OPENING_KEY, openingScript } from "@/lib/hero-opening";

function visit(stored: Record<string, string>, reducedMotion: boolean, pathname = "/fr/") {
  const dataset: Record<string, string> = {};
  const timers: (() => void)[] = [];
  const window = {
    sessionStorage: {
      getItem: (key: string) => stored[key] ?? null,
      setItem: (key: string, value: string) => {
        stored[key] = value;
      },
    },
    matchMedia: () => ({ matches: !reducedMotion }),
    location: { pathname },
  };
  new Function("window", "document", "setTimeout", openingScript())(
    window,
    { documentElement: { dataset } },
    (run: () => void) => timers.push(run),
  );
  return { dataset, timers };
}

describe("the hero opening", () => {
  it("plays on the first visit, then clears its mark", () => {
    const stored: Record<string, string> = {};
    const { dataset, timers } = visit(stored, false);
    expect("opening" in dataset).toBe(true);
    expect(stored[OPENING_KEY]).toBe("1");
    for (const run of timers) run();
    expect("opening" in dataset).toBe(false);
  });

  it("does not play again in the same visit", () => {
    const { dataset } = visit({ [OPENING_KEY]: "1" }, false);
    expect("opening" in dataset).toBe(false);
  });

  it("plays only on the home page", () => {
    const stored: Record<string, string> = {};
    expect("opening" in visit(stored, false, "/fr/menu/").dataset).toBe(false);
    expect(stored[OPENING_KEY]).toBeUndefined();
    expect("opening" in visit(stored, false, "/en").dataset).toBe(true);
  });

  it("never plays with reduced motion", () => {
    const { dataset } = visit({}, true);
    expect("opening" in dataset).toBe(false);
  });
});
