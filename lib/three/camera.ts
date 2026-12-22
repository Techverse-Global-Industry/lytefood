import type { Vec3 } from "./logo-poses";

export const CAMERA_FOV = 30;

export type CameraPose = { position: Vec3; target: Vec3 };

/** Distance at which a box of this width and height fills the view, for a given screen shape. */
export function fitDistance(width: number, height: number, fov: number, aspect: number): number {
  const tanHalf = Math.tan((fov * Math.PI) / 360);
  return Math.max(height / 2 / tanHalf, width / 2 / (tanHalf * aspect));
}

/** Facing the upright logo, with a margin around it. */
export function uprightPose(aspect: number): CameraPose {
  const distance = fitDistance(8.8, 6.8, CAMERA_FOV, aspect);
  return { position: [0, 0.8, distance], target: [0, 0.8, 0] };
}
