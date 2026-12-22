import type { ReactNode } from "react";

/**
 * A total in the display type, with the logo's rounded bar under it. The bar sits below the
 * figure, as it does under the chosen moment, because in front of a price it reads as a minus.
 */
export function TotalPrice({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block pb-2.5 font-bold font-display text-2xl text-bleu tabular-nums">
      {children}
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-1/2 h-1.5 w-6 -translate-x-1/2 rounded-full bg-orange-logo"
      />
    </span>
  );
}
