/**
 * The one easing of the site: smooth and slightly weighted, like setting down a plate. The same
 * curve is --ease-table in app/globals.css; a unit test keeps the two equal.
 */
export const TABLE_BEZIER = [0.22, 1, 0.36, 1] as const;

/** Seconds: a press, a change of state, and a photo opening from the table line. */
export const DURATION = { press: 0.15, change: 0.3, reveal: 0.9 } as const;

/** Motion runs only for people who have not asked their device to reduce it. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** Hover effects, such as a photo following the pointer, only where there is a real pointer. */
export const FINE_POINTER = "(hover: hover) and (pointer: fine)";
