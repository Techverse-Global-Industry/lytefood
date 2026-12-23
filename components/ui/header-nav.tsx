"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { Dictionary } from "@/content/i18n/fr";
import { useCart } from "@/lib/cart";
import { itemCount } from "@/lib/cart-lines";
import { format, type Locale } from "@/lib/i18n";
import { LanguageSwitch } from "./language-switch";
import { MenuIcon } from "./nav-icons";

type Props = {
  locale: Locale;
  text: Dictionary["nav"];
  cartCount: Dictionary["cart"];
  language: { target: Locale; label: string };
};

/**
 * Laptops: Menu, Restaurants and Événements, then Réserver, the language and the cart.
 * Phones: the language and a ≡ button for the pages the bottom bar does not hold.
 * The page you are on keeps its full underline, so colour is never the only sign.
 */
export function HeaderNav({ locale, text, cartCount, language }: Props) {
  const pathname = usePathname();
  const more = useRef<HTMLDetailsElement>(null);
  const count = itemCount(useCart((state) => state.lines));
  const isCurrent = (href: string) => pathname.startsWith(href.slice(0, -1));

  // A new page closes the phone menu
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on each change of page
  useEffect(() => {
    more.current?.removeAttribute("open");
  }, [pathname]);

  const pages = [
    { href: `/${locale}/menu/`, label: text.menu },
    { href: `/${locale}/restaurants/`, label: text.restaurants },
    { href: `/${locale}/evenements/`, label: text.eventsShort },
  ];
  const booking = { href: `/${locale}/reserver/`, label: text.booking };
  const cart = `/${locale}/commande/`;
  const countLabel = format(count === 1 ? cartCount.itemsOne : cartCount.itemsMany, { count });

  return (
    <>
      <nav aria-label={text.label} className="hidden md:block">
        <ul className="flex gap-7 lg:gap-9">
          {pages.map((page) => (
            <li key={page.href}>
              <Link
                href={page.href}
                aria-current={isCurrent(page.href) ? "page" : undefined}
                className="inline-flex min-h-11 items-center font-medium"
              >
                <span className="link-line link-nav">{page.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="ml-auto flex items-center gap-3 min-[380px]:gap-5 lg:gap-7">
        <Link
          href={booking.href}
          aria-current={isCurrent(booking.href) ? "page" : undefined}
          className="hidden min-h-11 items-center font-medium lg:inline-flex"
        >
          <span className="link-line link-nav">{booking.label}</span>
        </Link>
        <LanguageSwitch current={locale} target={language.target} label={language.label} />
        <Link
          href={cart}
          aria-current={isCurrent(cart) ? "page" : undefined}
          className="hidden min-h-11 items-center gap-2 font-medium md:inline-flex"
        >
          <span className="link-line link-nav">{text.cart}</span>
          {count > 0 && (
            <span className="min-w-6 rounded-full bg-ananas px-1.5 text-center font-semibold text-bois text-small tabular-nums leading-6">
              <span aria-hidden="true">{count}</span>
              <span className="sr-only">{countLabel}</span>
            </span>
          )}
        </Link>

        <details ref={more} className="md:hidden">
          <summary
            aria-label={text.more}
            className="-mr-2.5 flex size-11 cursor-pointer list-none items-center justify-center [&::-webkit-details-marker]:hidden"
          >
            <MenuIcon />
          </summary>
          <div className="absolute inset-x-0 top-full border-ligne border-b bg-nappe text-bois">
            <ul className="page py-2">
              {[...pages.slice(1), booking].map((link) => (
                <li key={link.href} className="border-ligne border-b last:border-b-0">
                  <Link
                    href={link.href}
                    onClick={() => more.current?.removeAttribute("open")}
                    aria-current={isCurrent(link.href) ? "page" : undefined}
                    className="flex min-h-14 items-center font-display text-dish aria-[current=page]:text-bleu"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </details>
      </div>
    </>
  );
}
