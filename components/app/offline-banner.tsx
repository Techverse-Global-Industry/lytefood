"use client";

import { format, type Locale } from "@/lib/i18n";
import { savedOn } from "@/lib/saved-on";
import { useOnline } from "@/lib/use-online";

type Props = { locale: Locale; template: string };

/** A thin line at the top while offline, with the date the prices were saved. */
export function OfflineBanner({ locale, template }: Props) {
  const online = useOnline();
  return (
    <div aria-live="polite">
      {!online && (
        <p role="status" className="bg-bois px-4 py-2 text-center font-semibold text-sm text-white">
          {format(template, { date: savedOn(locale) })}
        </p>
      )}
    </div>
  );
}
