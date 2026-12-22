import { describe, expect, it } from "vitest";
import { robotsRules } from "@/lib/demo";

describe("robotsRules", () => {
  it("blocks every page in demo mode", () => {
    expect(robotsRules(true)).toEqual({ userAgent: "*", disallow: "/" });
  });

  it("opens the site but keeps the staff board hidden after launch", () => {
    expect(robotsRules(false)).toEqual({ userAgent: "*", allow: "/", disallow: "/equipe/" });
  });
});
