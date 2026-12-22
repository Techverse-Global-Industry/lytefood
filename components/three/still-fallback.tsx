"use client";

import { Photo } from "@/components/ui/photo";
import type { Locale } from "@/lib/i18n";

type Props = {
  mediaKey: string;
  locale: Locale;
};

/** The scene as one photo: shown first, and kept for the Still level. */
export function StillFallback({ mediaKey, locale }: Props) {
  return (
    <Photo
      mediaKey={mediaKey}
      locale={locale}
      sizes="(min-width: 768px) 66vw, 100vw"
      preload
      className="absolute inset-0"
    />
  );
}
