"use client";

import type { Dictionary } from "@/content/i18n/fr";
import { openStatus } from "@/lib/hours";
import { format, type Locale } from "@/lib/i18n";
import { dayName, formatClock } from "@/lib/time";
import type { Branch } from "@/lib/types";
import { useNow } from "@/lib/use-now";

type Props = {
  branch: Branch;
  locale: Locale;
  text: Dictionary["branch"];
  days: Dictionary["days"];
  /** Add "horaires à confirmer" here; off where the page says it once for every branch */
  note?: boolean;
};

/** "Ouvert jusqu’à 23h00", or when it opens next, worked out in the browser at the real time. */
export function OpenStatus({ branch, locale, text, days, note = true }: Props) {
  const now = useNow();
  if (!now) return <span aria-hidden="true">&nbsp;</span>;

  const status = openStatus(branch, now);
  const label = status.open
    ? format(text.openUntil, { time: formatClock(status.closesAt, locale) })
    : status.opensAt
      ? format(text.opensAt, {
          day: dayName(status.opensAt, now, locale, days),
          time: formatClock(status.opensAt, locale),
        })
      : text.closed;

  return (
    <span>
      <span
        aria-hidden="true"
        className={`mr-1.5 inline-block size-2 rounded-full ${status.open ? "bg-bleu" : "bg-braise"}`}
      />
      {label}
      {note && !branch.hoursConfirmed && ` · ${text.toConfirm}`}
    </span>
  );
}
