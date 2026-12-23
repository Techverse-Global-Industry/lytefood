import { describe, expect, it } from "vitest";
import { media } from "@/content/media";
import { photoBlur } from "@/content/photo-blur";

describe("blurred stand-ins", () => {
  it("exist for every published photo", () => {
    const photos = media.filter((slot) => slot.kind === "photo" && slot.file);
    for (const slot of photos) {
      expect(photoBlur[slot.file ?? ""], slot.key).toMatch(/^data:image\/webp;base64,/);
    }
  });
});
