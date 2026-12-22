"use client";

import Image from "next/image";
import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import { getMedia } from "@/lib/media";
import { CutleryIcon } from "./nav-icons";

type Props = {
  mediaKey: string;
  locale: Locale;
  /** Same format as the sizes attribute, such as "(min-width: 768px) 50vw, 100vw" */
  sizes: string;
  /** Crop to this ratio, such as "4 / 3"; the photo's own ratio by default */
  aspect?: string;
  preload?: boolean;
  className?: string;
};

/** A photo from the media list, or a quiet brand placeholder of the same size when there is none. */
export function Photo({ mediaKey, locale, sizes, aspect, preload = false, className = "" }: Props) {
  const slot = getMedia(mediaKey);
  const [failed, setFailed] = useState(false);
  if (slot.kind !== "photo") throw new Error(`Not a photo: ${mediaKey}`);

  const alt = slot.description[locale];
  const ratio = aspect ?? `${slot.width} / ${slot.height}`;

  return (
    <div
      className={`relative overflow-hidden bg-bleu/10 ${className}`}
      style={{ aspectRatio: ratio }}
    >
      {slot.file && !failed ? (
        <Image
          src={slot.file}
          alt={alt}
          fill
          sizes={sizes}
          quality={70}
          preload={preload}
          className="object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        // A centred mark, not a bar in the corner, so a missing photo does not look like one loading
        <div
          role="img"
          aria-label={alt}
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-bleu/40"
        >
          <span className="[&>svg]:size-10">
            <CutleryIcon />
          </span>
          <span className="h-1.5 w-6 rounded-full bg-orange-logo" />
        </div>
      )}
    </div>
  );
}
