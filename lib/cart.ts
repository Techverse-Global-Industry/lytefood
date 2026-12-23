import { useEffect, useState } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { addLine, type CartLine, setLineQuantity } from "./cart-lines";
import { listBranches } from "./menu";

export type CustomerDetails = { name: string; area: string };

/** Pickup or delivery, chosen on the home page or at checkout */
export type CartMode = "retrait" | "livraison";

type CartState = {
  /** The branch last chosen; the first branch until the visitor picks one */
  branch: string;
  lines: CartLine[];
  mode: CartMode;
  /** Kept on this phone so the next checkout is quicker */
  customer: CustomerDetails;
  setBranch: (slug: string) => void;
  setMode: (mode: CartMode) => void;
  add: (line: CartLine) => void;
  setQuantity: (key: string, quantity: number) => void;
  replace: (branch: string, lines: CartLine[]) => void;
  clearLines: () => void;
  setCustomer: (details: Partial<CustomerDetails>) => void;
  forget: () => void;
};

const empty = () => ({
  branch: listBranches()[0]?.slug ?? "",
  lines: [] as CartLine[],
  mode: "retrait" as CartMode,
  customer: { name: "", area: "" },
});

/**
 * The cart, saved in this browser. It is read back after the first render, so the page built
 * in advance and the first screen agree.
 */
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      ...empty(),
      setBranch: (branch) => set({ branch }),
      setMode: (mode) => set({ mode }),
      add: (line) => set((state) => ({ lines: addLine(state.lines, line) })),
      setQuantity: (key, quantity) =>
        set((state) => ({ lines: setLineQuantity(state.lines, key, quantity) })),
      replace: (branch, lines) => set({ branch, lines }),
      clearLines: () => set({ lines: [] }),
      setCustomer: (details) => set((state) => ({ customer: { ...state.customer, ...details } })),
      forget: () => set(empty()),
    }),
    {
      name: "lyte:panier",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: ({ branch, lines, mode, customer }) => ({ branch, lines, mode, customer }),
    },
  ),
);

/** Reads the saved cart back into the page. Called once, from the layout. */
export function useRestoreCart(): void {
  useEffect(() => {
    void useCart.persist.rehydrate();
  }, []);
}

/** True once the saved cart has been read, so an empty cart is not shown by mistake. */
export function useCartHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const unsubscribe = useCart.persist.onFinishHydration(() => setHydrated(true));
    setHydrated(useCart.persist.hasHydrated());
    return unsubscribe;
  }, []);
  return hydrated;
}
