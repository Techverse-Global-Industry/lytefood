import type { BufferGeometry } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Vec3 } from "./logo-poses";

const SEGMENTS = 2;
const RADIUS = 0.09;

/**
 * A rounded bar at its upright size, carrying its table size as a morph target, so the fold
 * keeps clean rounded corners instead of stretching them.
 */
export function makeBarGeometry(upright: Vec3, table: Vec3): BufferGeometry {
  const geometry = new RoundedBoxGeometry(upright[0], upright[1], upright[2], SEGMENTS, RADIUS);
  const target = new RoundedBoxGeometry(table[0], table[1], table[2], SEGMENTS, RADIUS);
  geometry.morphAttributes.position = [target.getAttribute("position")];
  geometry.morphAttributes.normal = [target.getAttribute("normal")];
  return geometry;
}

export function triangleCount(geometry: BufferGeometry): number {
  const index = geometry.getIndex();
  return (index ? index.count : geometry.getAttribute("position").count) / 3;
}
