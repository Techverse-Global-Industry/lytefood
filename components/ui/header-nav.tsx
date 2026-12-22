"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import type { Dictionary } from "@/content/i18n/fr";
import { useCart } from "@/lib/cart";
import { itemCount } from "@/lib/cart-lines";
import type { Locale } from "@/lib/i18n";
import { MenuIcon } from "./nav-icons";

type Props = { locale: Locale; text: Dictionary["nav"] };

/** Page links in the header on laptops; on phones, the ≡ button holds what the bottom bar does not. */
export function HeaderNav({ locale, text }: Props) {
  const pathname = usePathname();
  const more = useRef<HTMLDetailsElement>(null);
  const count = itemCount(useCart((state) => state.lines));
  const links = [
    { href: `/${locale}/menu/`, label: text.menu },
    { href: `/${locale}/reserver/`, label: text.booking },
    { href: `/${locale}/restaurants/`, label: text.restaurants },
    { href: `/${locale}/evenements/`, label: text.events },
    { href: `/${locale}/mes-commandes/`, label: text.orders },
    { href: `/${locale}/commande/`, label: count > 0 ? `${text.cart} (${count})` : text.cart },
  ];
  const isCurrent = (href: string) => pathname.startsWith(href.slice(0, -1));

  return (
    <>
      <nav aria-label={text.label} className="hidden md:block">
        <ul className="flex gap-1">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isCurrent(link.href) ? "page" : undefined}
                className="relative inline-flex min-h-11 items-center rounded-full px-3 font-semibold hover:bg-white aria-[current=page]:text-bleu"
              >
                {link.label}
                {isCurrent(link.href) && (
                  // The logo's bar marks the page, as on the phone tab bar, so colour is not the only sign
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 bottom-0.5 h-1 rounded-full bg-orange-logo"
                  />
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <details ref={more} className="relative order-last md:hidden">
        <summary
          aria-label={text.more}
          className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full [&::-webkit-details-marker]:hidden"
        >
          <MenuIcon />
        </summary>
        <ul className="absolute top-12 right-0 z-40 min-w-52 rounded-2xl bg-white p-2 shadow-lg">
          {[
            { href: `/${locale}/reserver/`, label: text.booking },
            { href: `/${locale}/restaurants/`, label: text.restaurants },
            { href: `/${locale}/evenements/`, label: text.events },
          ].map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => more.current?.removeAttribute("open")}
                className="flex min-h-11 items-center rounded-xl px-3 font-semibold"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </details>
    </>
  );
}
