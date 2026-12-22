import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { format, getDictionary, isLocale } from "@/lib/i18n";
import { savedOn } from "@/lib/saved-on";
import { alternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/hors-ligne">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang)
    ? { title: getDictionary(lang).offline.title, alternates: alternates(lang, "hors-ligne/") }
    : {};
}

/** Shown for any page that was never saved, when there is no connection. */
export default async function OfflinePage({ params }: PageProps<"/[lang]/hors-ligne">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const links = [
    { href: `/${lang}/menu/`, label: t.nav.menu },
    { href: `/${lang}/commande/`, label: t.nav.cart },
    { href: `/${lang}/mes-commandes/`, label: t.nav.orders },
  ];

  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-6">
      <h1 className="text-4xl">{t.offline.title}</h1>
      <p className="mt-3 text-lg">{t.offline.intro}</p>
      <p className="mt-2 text-sm">{format(t.offline.saved, { date: savedOn(lang) })}</p>
      <ul className="mt-6 flex flex-col gap-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="flex min-h-12 items-center rounded-2xl bg-white px-4 font-semibold text-bleu"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
