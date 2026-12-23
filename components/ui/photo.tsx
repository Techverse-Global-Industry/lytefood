"use client";

import Image from "next/image";
import { useState } from "react";
import { photoBlur } from "@/content/photo-blur";
import type { Locale } from "@/lib/i18n";
import { getMedia } from "@/lib/media";
import { CutleryIcon } from "./nav-icons";

type Props = {
  mediaKey: string;
  locale: Locale;
  /** Same format as the sizes attribute, such as "(min-width: 768px) 50vw, 100vw" */
  sizes: string;
  /**
   * Crop to this ratio, such as "4 / 5"; "fill" to cover a positioned parent, with the size and
   * place given in className; the photo's own ratio by default.
   */
  aspect?: string;
  preload?: boolean;
  /** Ask the browser to fetch it first, for a photo in the first screen */
  priority?: boolean;
  /** Shown while the photo loads: linen on light sections, night blue on dark ones */
  backdrop?: "lin" | "nuit";
  className?: string;
  /** Classes for the image itself, such as a zoom on hover */
  imageClassName?: string;
};

/**
 * A photo from the media list, cropped around its focus point. While it loads, a tiny blurred
 * copy of it fills the frame, then the sharp photo replaces it. When a slot has no photo yet, a
 * quiet brand mark of the same size stands in, so the page never shows a broken image.
 */
export function Photo({
  mediaKey,
  locale,
  sizes,
  aspect,
  preload = false,
  priority = false,
  backdrop = "lin",
  className = "",
  imageClassName = "",
}: Props) {
  const slot = getMedia(mediaKey);
  const [failed, setFailed] = useState(false);
  if (slot.kind !== "photo") throw new Error(`Not a photo: ${mediaKey}`);

  const alt = slot.description[locale];
  const blur = slot.file ? photoBlur[slot.file] : undefined;
  const fill = aspect === "fill";
  const ratio = aspect ?? `${slot.width} / ${slot.height}`;

  return (
    <div
      className={`overflow-hidden ${fill ? "" : "relative"} ${backdrop === "nuit" ? "bg-nuit" : "bg-lin"} ${className}`}
      style={fill ? undefined : { aspectRatio: ratio }}
    >
      {slot.file && !failed ? (
        <Image
          src={slot.file}
          alt={alt}
          fill
          sizes={sizes}
          quality={70}
          preload={preload}
          fetchPriority={priority ? "high" : undefined}
          placeholder={blur ? "blur" : "empty"}
          blurDataURL={blur}
          className={`object-cover ${imageClassName}`}
          style={slot.focus ? { objectPosition: slot.focus } : undefined}
          onError={() => setFailed(true)}
        />
      ) : (
        // A centred mark, not a bar in the corner, so a missing photo does not look like one loading
        <div
          role="img"
          aria-label={alt}
          className="absolute inset-0 flex items-center justify-center text-bois/30"
        >
          <span className="[&>svg]:size-10">
            <CutleryIcon />
          </span>
        </div>
      )}
    </div>
  );
}
