"use client";

import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import type { Locale } from "@/lib/i18n";

type Props = { branch: string; locale: Locale; label: string };

/** Chooses this branch for the cart, then opens the menu. */
export function OrderHere({ branch, locale, label }: Props) {
  const router = useRouter();
  const setBranch = useCart((state) => state.setBranch);
  return (
    <button
      type="button"
      onClick={() => {
        setBranch(branch);
        router.push(`/${locale}/menu/`);
      }}
      className="min-h-12 rounded-full bg-braise px-6 font-semibold text-white"
    >
      {label}
    </button>
  );
}
