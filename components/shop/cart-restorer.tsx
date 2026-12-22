"use client";

import { useRestoreCart } from "@/lib/cart";

/** Reads the saved cart once the page runs in the browser. */
export function CartRestorer() {
  useRestoreCart();
  return null;
}
