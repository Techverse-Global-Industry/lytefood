import { media } from "@/content/media";
import type { MediaSlot } from "./types";

const slots = new Map(media.map((slot) => [slot.key, slot]));

export function getMedia(key: string): MediaSlot {
  const slot = slots.get(key);
  if (!slot) throw new Error(`Unknown media key: ${key}`);
  return slot;
}
