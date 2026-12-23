"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { Dictionary } from "@/content/i18n/fr";
import { useCart } from "@/lib/cart";
import { itemCount } from "@/lib/cart-lines";
import type { Locale } from "@/lib/i18n";
import { BagIcon, CutleryIcon, HomeIcon, ReceiptIcon } from "./nav-icons";

type Props = { locale: Locale; text: Dictionary["nav"] };

type Item = { href: string; label: string; icon: ReactNode; badge?: number };

/** Accueil, Menu, Panier and Mes commandes, at the bottom of phone screens; the page you are on in blue. */
export function BottomNav({ locale, text }: Props) {
  const pathname = usePathname();
  const count = itemCount(useCart((state) => state.lines));
  const home = `/${locale}/`;
  const items: Item[] = [
    { href: home, label: text.home, icon: <HomeIcon /> },
    { href: `/${locale}/menu/`, label: text.menu, icon: <CutleryIcon /> },
    { href: `/${locale}/commande/`, label: text.cart, icon: <BagIcon />, badge: count },
    { href: `/${locale}/mes-commandes/`, label: text.orders, icon: <ReceiptIcon /> },
  ];
  const current = (href: string) => {
    const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
    return href === home ? path === home : path.startsWith(href);
  };

  return (
    <nav
      aria-label={text.label}
      // Measured by pages that scroll content into the space above this bar
      data-bottom-bar=""
      className="fixed inset-x-0 bottom-0 z-30 border-ligne border-t bg-nappe pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-4">
        {items.map((item) => {
          const active = current(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-16 flex-col items-center justify-center gap-1 text-xs transition-colors duration-150 ease-table ${
                  active ? "font-semibold text-bleu" : "font-medium text-bois-doux"
                }`}
              >
                {item.icon}
                {item.label}
                {item.badge ? (
                  <span className="absolute top-1.5 left-1/2 ml-2 min-w-5 rounded-full bg-ananas px-1 text-center font-semibold text-bois text-xs tabular-nums leading-5">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
