import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/confidentialite">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang)
    ? { title: getDictionary(lang).privacy.title, alternates: alternates(lang, "confidentialite/") }
    : {};
}

export default async function PrivacyPage({ params }: PageProps<"/[lang]/confidentialite">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang).privacy;

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-6">
      <h1 className="text-4xl">{t.title}</h1>
      <p className="mt-3 text-lg">{t.intro}</p>
      {Object.values(t.sections).map((section) => (
        <section key={section.title} className="mt-6">
          <h2 className="text-2xl">{section.title}</h2>
          <p className="mt-2">{section.body}</p>
        </section>
      ))}
    </main>
  );
}
