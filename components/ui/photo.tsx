"use client";

import Image from "next/image";
import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import { getMedia } from "@/lib/media";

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

/** A photo from the media list, or a plain brand placeholder of the same size when there is none. */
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
        <div role="img" aria-label={alt} className="absolute inset-0 flex items-end p-4">
          <span className="h-2.5 w-16 rounded-full bg-orange-logo" />
        </div>
      )}
    </div>
  );
}
