import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OpenStatus } from "@/components/ui/open-status";
import { getDictionary, isLocale } from "@/lib/i18n";
import { listBranches } from "@/lib/menu";
import { alternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/restaurants">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang)
    ? { title: getDictionary(lang).restaurants.title, alternates: alternates(lang, "restaurants/") }
    : {};
}

export default async function BranchesPage({ params }: PageProps<"/[lang]/restaurants">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-6">
      <h1 className="text-4xl">{t.restaurants.title}</h1>
      <p className="mt-2">{t.restaurants.intro}</p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {listBranches().map((branch) => (
          <li key={branch.slug} className="flex flex-col gap-2 rounded-3xl bg-white p-5">
            <h2 className="text-2xl">{branch.name}</h2>
            <p>{branch.city}</p>
            <p className="text-sm">
              <OpenStatus branch={branch} locale={lang} text={t.branch} days={t.days} />
            </p>
            <Link
              href={`/${lang}/restaurants/${branch.slug}/`}
              className="inline-flex min-h-11 items-center self-start font-semibold text-bleu underline underline-offset-4"
            >
              {t.restaurants.details}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
