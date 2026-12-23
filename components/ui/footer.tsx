import Link from "next/link";
import { isDemo } from "@/lib/demo";
import { getDictionary, type Locale, otherLocale } from "@/lib/i18n";
import { listBranches } from "@/lib/menu";
import { LanguageSwitch } from "./language-switch";
import { LogoMark } from "./logo-mark";

type Column = { title: string; links: { href: string; label: string }[] };

export function Footer({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const target = otherLocale(locale);
  const columns: Column[] = [
    {
      title: t.footer.pages,
      links: [
        { href: `/${locale}/menu/`, label: t.nav.menu },
        { href: `/${locale}/reserver/`, label: t.booking.title },
        { href: `/${locale}/evenements/`, label: t.nav.events },
        { href: `/${locale}/mes-commandes/`, label: t.nav.orders },
      ],
    },
    {
      title: t.footer.restaurants,
      links: listBranches().map((branch) => ({
        href: `/${locale}/restaurants/${branch.slug}/`,
        label: branch.name,
      })),
    },
    {
      title: t.footer.help,
      links: [
        { href: `/${locale}/commande/`, label: t.nav.cart },
        { href: `/${locale}/confidentialite/`, label: t.footer.privacy },
        { href: `/${locale}/mentions-legales/`, label: t.footer.legal },
      ],
    },
  ];

  return (
    // The bottom padding keeps the last line clear of the phone tab bar
    <footer
      data-tone="nuit"
      className="bg-nuit pb-[calc(4rem+env(safe-area-inset-bottom))] text-nappe md:pb-0"
    >
      <div className="page grid grid-cols-2 gap-x-6 gap-y-12 pt-18 pb-10 lg:grid-cols-12 lg:pt-28">
        <div className="col-span-2 flex flex-col gap-5 lg:col-span-5">
          <Link
            href={`/${locale}/`}
            aria-label={t.header.homeLink}
            className="-mx-1 flex min-h-11 items-center gap-3 self-start px-1"
          >
            <LogoMark tone="on-blue" className="h-9 w-auto" />
            <span className="font-display text-[1.75rem] leading-none">LYTE FOOD</span>
          </Link>
          <p className="measure max-w-[22ch] font-display text-dish text-nappe/85">
            {t.footer.tagline}
          </p>
        </div>

        <nav
          aria-label={t.footer.siteMap}
          className="col-span-2 grid grid-cols-2 gap-x-6 gap-y-12 lg:col-span-7 lg:grid-cols-7"
        >
          {columns.map((column) => (
            <div
              key={column.title}
              className="flex flex-col gap-3 last:col-span-2 lg:col-span-2 lg:last:col-span-3"
            >
              <h2 className="font-medium font-sans text-nappe/70 text-small">{column.title}</h2>
              <ul className="flex flex-col">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="inline-flex min-h-11 items-center">
                      <span className="link-line link-nav">{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="page">
        <div className="flex flex-col gap-2 border-nappe/15 border-t py-6 text-nappe/70 text-small sm:flex-row sm:items-center sm:justify-between">
          {isDemo ? <p>{t.footer.demo}</p> : <p>LYTE FOOD</p>}
          <LanguageSwitch
            current={locale}
            target={target}
            label={getDictionary(target).language.switchLabel}
          />
        </div>
      </div>
    </footer>
  );
}
