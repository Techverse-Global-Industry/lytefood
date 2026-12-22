import { describe, expect, it } from "vitest";
import { makeBarGeometry, triangleCount } from "@/lib/three/bar-geometry";
import { logoBars } from "@/lib/three/logo-poses";

describe("logo table geometry", () => {
  const geometries = logoBars.map((bar) => makeBarGeometry(bar.upright.size, bar.table.size));

  it("stays within the 8,000 triangle budget for the table and lamps", () => {
    const total = geometries.reduce((sum, geometry) => sum + triangleCount(geometry), 0);
    expect(total).toBeLessThanOrEqual(8000);
  });

  it("gives every bar a table morph with the same number of points", () => {
    for (const geometry of geometries) {
      const [target] = geometry.morphAttributes.position ?? [];
      expect(target?.count).toBe(geometry.getAttribute("position").count);
    }
  });

  it("morphs the orange bar out to the full tabletop", () => {
    const index = logoBars.findIndex((bar) => bar.id === "plateau");
    const geometry = geometries[index];
    const target = geometry?.morphAttributes.position?.[0];
    if (!geometry || !target) throw new Error("missing tabletop geometry");
    let maxX = 0;
    let maxZ = 0;
    for (let i = 0; i < target.count; i++) {
      maxX = Math.max(maxX, Math.abs(target.getX(i)));
      maxZ = Math.max(maxZ, Math.abs(target.getZ(i)));
    }
    expect(maxX).toBeCloseTo(3.38 / 2, 3);
    expect(maxZ).toBeCloseTo(1, 3);
  });
});
