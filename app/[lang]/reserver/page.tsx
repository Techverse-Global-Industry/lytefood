import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/shop/booking-form";
import { getDictionary, isLocale } from "@/lib/i18n";
import { listBranches } from "@/lib/menu";
import { alternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/reserver">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang)
    ? { title: getDictionary(lang).booking.title, alternates: alternates(lang, "reserver/") }
    : {};
}

export default async function BookingPage({ params }: PageProps<"/[lang]/reserver">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-6">
      <h1 className="text-4xl">{t.booking.title}</h1>
      <p className="mt-2 mb-4 max-w-xl">{t.booking.intro}</p>
      <BookingForm
        branches={listBranches()}
        locale={lang}
        text={{
          booking: t.booking,
          branch: t.branch,
          days: t.days,
          dish: t.dish,
          whatsapp: t.whatsapp,
          offline: t.offline,
        }}
      />
    </main>
  );
}
