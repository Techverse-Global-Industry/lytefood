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

/** Seated eye level: a little above the tabletop, looking down at the dish. */
export function seatedPose(aspect: number): CameraPose {
  const distance = fitDistance(4.4, 2.6, CAMERA_FOV, aspect);
  return { position: [0, 2.2, distance], target: [0, 0.05, 0] };
}

function mix(a: Vec3, b: Vec3, t: number): Vec3 {
  return [a[0] * (1 - t) + b[0] * t, a[1] * (1 - t) + b[1] * t, a[2] * (1 - t) + b[2] * t];
}

export function cameraAt(progress: number, aspect: number): CameraPose {
  const from = uprightPose(aspect);
  const to = seatedPose(aspect);
  return {
    position: mix(from.position, to.position, progress),
    target: mix(from.target, to.target, progress),
  };
}
