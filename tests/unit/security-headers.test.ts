import { describe, expect, it } from "vitest";
import { CONTENT_SECURITY_POLICY, securityHeaders } from "@/lib/security-headers";

const keys = (options: { demo: boolean; production: boolean }) =>
  securityHeaders(options).map((header) => header.key);

describe("security headers", () => {
  it("send the policy and the standard headers in production", () => {
    expect(keys({ demo: false, production: true })).toEqual([
      "Content-Security-Policy",
      "X-Content-Type-Options",
      "X-Frame-Options",
      "Referrer-Policy",
      "Permissions-Policy",
      "Strict-Transport-Security",
    ]);
  });

  it("keep the demo out of search engines", () => {
    expect(securityHeaders({ demo: true, production: true })).toContainEqual({
      key: "X-Robots-Tag",
      value: "noindex, nofollow",
    });
  });

  it("leave the policy out while developing", () => {
    expect(keys({ demo: true, production: false })).not.toContain("Content-Security-Policy");
  });

  it("allow nothing from other sites and no framing", () => {
    expect(CONTENT_SECURITY_POLICY).toContain("default-src 'self'");
    expect(CONTENT_SECURITY_POLICY).toContain("frame-ancestors 'none'");
    expect(CONTENT_SECURITY_POLICY).toContain("object-src 'none'");
    expect(CONTENT_SECURITY_POLICY).not.toMatch(/https?:/);
    expect(CONTENT_SECURITY_POLICY).not.toContain("'unsafe-eval'");
  });
});
