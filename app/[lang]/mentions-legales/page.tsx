import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/mentions-legales">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang)
    ? { title: getDictionary(lang).legal.title, alternates: alternates(lang, "mentions-legales/") }
    : {};
}

export default async function LegalPage({ params }: PageProps<"/[lang]/mentions-legales">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang).legal;

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-6">
      <h1 className="text-4xl">{t.title}</h1>
      <div className="mt-4 flex flex-col gap-3 text-lg">
        <p className="font-semibold">{t.demo}</p>
        <p>{t.publisher}</p>
        <p>{t.hosting}</p>
        <p>{t.content}</p>
      </div>
    </main>
  );
}
