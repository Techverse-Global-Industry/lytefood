import { describe, expect, it } from "vitest";
import { makeOrderId, ORDER_ID_PATTERN } from "@/lib/orders/id";

describe("makeOrderId", () => {
  it("starts with the branch code", () => {
    expect(makeOrderId("AV")).toMatch(/^AV-/);
  });

  it("uses only unambiguous letters and digits", () => {
    for (let i = 0; i < 500; i++) {
      const id = makeOrderId("SR");
      expect(id).toMatch(ORDER_ID_PATTERN);
      expect(id.slice(3)).not.toMatch(/[01ILO]/);
    }
  });

  it("is repeatable from the same random bytes", () => {
    const fixed = () => new Uint8Array([0, 1, 30, 31]);
    expect(makeOrderId("CA", fixed)).toBe("CA-23Z2");
  });
});
