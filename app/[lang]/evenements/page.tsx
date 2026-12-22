import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuoteForm } from "@/components/shop/quote-form";
import { Photo } from "@/components/ui/photo";
import { getDictionary, isLocale } from "@/lib/i18n";
import { listBranches } from "@/lib/menu";
import { alternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/evenements">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang)
    ? { title: getDictionary(lang).events.title, alternates: alternates(lang, "evenements/") }
    : {};
}

export default async function EventsPage({ params }: PageProps<"/[lang]/evenements">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-6">
      <h1 className="text-4xl">{t.events.title}</h1>
      <p className="mt-2 max-w-2xl text-lg">{t.events.intro}</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {[
          { key: "service.groupe", title: t.events.teamTitle, body: t.events.teamText },
          { key: "service.cuisine", title: t.events.cateringTitle, body: t.events.cateringText },
        ].map((card) => (
          <section key={card.key} className="overflow-hidden rounded-3xl bg-white">
            <Photo
              mediaKey={card.key}
              locale={lang}
              aspect="16 / 9"
              sizes="(min-width: 768px) 50vw, 100vw"
            />
            <div className="p-5">
              <h2 className="text-2xl">{card.title}</h2>
              <p className="mt-1">{card.body}</p>
            </div>
          </section>
        ))}
      </div>
      <p className="mt-2 text-sm">{t.events.photoNote}</p>
      <div className="mt-6 max-w-2xl">
        <QuoteForm
          branches={listBranches()}
          locale={lang}
          text={{
            events: t.events,
            branch: t.branch,
            days: t.days,
            whatsapp: t.whatsapp,
            offline: t.offline,
          }}
        />
      </div>
    </main>
  );
}
