import { describe, expect, it } from "vitest";
import { type BarPose, logoBars, poseAt, TABLETOP } from "@/lib/three/logo-poses";

function ends(pose: BarPose): [[number, number], [number, number]] {
  const [cx, cy] = pose.center;
  const half = pose.size[0] / 2;
  const angle = pose.rotation[2];
  const dx = Math.cos(angle) * half;
  const dy = Math.sin(angle) * half;
  return [
    [cx - dx, cy - dy],
    [cx + dx, cy + dy],
  ];
}

function bar(id: string) {
  const found = logoBars.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`missing bar ${id}`);
  return found;
}

/** The measurements from the brief, as from and to points. */
const brief: [string, string, [number, number], [number, number]][] = [
  ["bras-gauche", "#2f52a2", [0, 0.1], [-3.4, 3.5]],
  ["bras-droit", "#2f52a2", [0, 0.1], [3.4, 3.5]],
  ["tige", "#2f52a2", [0, 0], [0, -1.97]],
  ["v-gauche", "#402417", [0, 0.69], [-2.72, 3.42]],
  ["v-droit", "#402417", [0, 0.69], [2.72, 3.42]],
  ["plateau", "#ce5a39", [-0.7, 0], [0.7, 0]],
  ["traverse-gauche", "#402417", [-1.69, 0], [-0.85, 0]],
  ["pied-avant-gauche", "#402417", [-1.58, 0], [-1.58, -1.97]],
  ["traverse-droite", "#402417", [0.85, 0], [1.69, 0]],
  ["pied-avant-droit", "#402417", [1.58, 0], [1.58, -1.97]],
];

describe("upright logo", () => {
  it.each(brief)("%s runs between the measured points", (id, colour, from, to) => {
    const part = bar(id);
    const [start, end] = ends(part.upright);
    expect(part.colour).toBe(colour);
    expect(start[0]).toBeCloseTo(from[0], 6);
    expect(start[1]).toBeCloseTo(from[1], 6);
    expect(end[0]).toBeCloseTo(to[0], 6);
    expect(end[1]).toBeCloseTo(to[1], 6);
    expect(part.upright.center[2]).toBe(0);
  });

  it("hides each back leg inside its front leg", () => {
    expect(bar("pied-arriere-gauche").upright).toEqual(bar("pied-avant-gauche").upright);
    expect(bar("pied-arriere-droit").upright).toEqual(bar("pied-avant-droit").upright);
  });
});

describe("folded table", () => {
  it("widens the orange bar into the tabletop", () => {
    expect(bar("plateau").table.size).toEqual([TABLETOP.width, 0.22, TABLETOP.depth]);
  });

  it("puts a leg under each corner of the top", () => {
    const corners = [
      "pied-avant-gauche",
      "pied-avant-droit",
      "pied-arriere-gauche",
      "pied-arriere-droit",
    ].map((id) => bar(id).table.center);
    for (const [x, , z] of corners) {
      expect(Math.abs(x)).toBeLessThan(TABLETOP.width / 2);
      expect(Math.abs(x)).toBeGreaterThan(TABLETOP.width / 2 - 0.2);
      expect(Math.abs(z)).toBeLessThan(TABLETOP.depth / 2);
      expect(Math.abs(z)).toBeGreaterThan(TABLETOP.depth / 2 - 0.2);
    }
  });

  it("lowers the arms behind the dish as a level back rail above the top", () => {
    for (const id of ["bras-gauche", "bras-droit", "v-gauche", "v-droit"]) {
      const { center, rotation } = bar(id).table;
      expect(center[1]).toBeGreaterThan(TABLETOP.top);
      expect(center[2]).toBeLessThan(0);
      expect(Math.sin(rotation[2])).toBeCloseTo(0, 6);
    }
  });

  it("is mirrored left to right", () => {
    const pairs = [
      ["bras-gauche", "bras-droit"],
      ["v-gauche", "v-droit"],
      ["traverse-gauche", "traverse-droite"],
      ["pied-avant-gauche", "pied-avant-droit"],
      ["pied-arriere-gauche", "pied-arriere-droit"],
    ];
    for (const [left = "", right = ""] of pairs) {
      const a = bar(left).table.center;
      const b = bar(right).table.center;
      expect(a[0]).toBeCloseTo(-b[0], 6);
      expect(a[1]).toBeCloseTo(b[1], 6);
      expect(a[2]).toBeCloseTo(b[2], 6);
    }
  });
});

describe("poseAt", () => {
  it("starts upright, ends as a table and clamps outside that range", () => {
    for (const part of logoBars) {
      expect(poseAt(part, 0)).toEqual(part.upright);
      expect(poseAt(part, 1)).toEqual(part.table);
      expect(poseAt(part, -2)).toEqual(part.upright);
      expect(poseAt(part, 3)).toEqual(part.table);
    }
  });
});
