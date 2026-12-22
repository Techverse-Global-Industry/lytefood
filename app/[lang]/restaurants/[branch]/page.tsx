import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderHere } from "@/components/shop/order-here";
import { OpenStatus } from "@/components/ui/open-status";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { isDemo } from "@/lib/demo";
import { format, getDictionary, isLocale } from "@/lib/i18n";
import { getBranch, listBranches } from "@/lib/menu";
import { alternates } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { jsonForScript, restaurantData } from "@/lib/structured-data";
import { formatHourString } from "@/lib/time";
import { demoWhatsAppNumber, helloMessage, recipientFor, whatsappUrl } from "@/lib/whatsapp";

export const dynamicParams = false;

export function generateStaticParams() {
  return listBranches().map((branch) => ({ branch: branch.slug }));
}

/** Monday first, as menus and opening hours are read in Cotonou. */
const WEEK = [1, 2, 3, 4, 5, 6, 0];

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/restaurants/[branch]">): Promise<Metadata> {
  const { lang, branch: slug } = await params;
  const branch = getBranch(slug);
  if (!isLocale(lang) || !branch) return {};
  return {
    title: format(getDictionary(lang).restaurants.page, { name: branch.name }),
    alternates: alternates(lang, `restaurants/${branch.slug}/`),
  };
}

export default async function BranchPage({ params }: PageProps<"/[lang]/restaurants/[branch]">) {
  const { lang, branch: slug } = await params;
  const branch = getBranch(slug);
  if (!isLocale(lang) || !branch) notFound();
  const t = getDictionary(lang);
  const weekday = new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", {
    weekday: "long",
    timeZone: "UTC",
  });
  // 4 January 2026 was a Sunday, so day n of the week falls on 4 + n January.
  const dayName = (day: number) => weekday.format(new Date(Date.UTC(2026, 0, 4 + day)));
  const recipient = recipientFor(branch, isDemo, demoWhatsAppNumber);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-6">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: our own data, escaped for a script tag
        dangerouslySetInnerHTML={{ __html: jsonForScript(restaurantData(branch, siteUrl(), lang)) }}
      />
      <Link
        href={`/${lang}/restaurants/`}
        className="inline-flex min-h-11 items-center font-semibold text-bleu underline underline-offset-4"
      >
        {t.restaurants.title}
      </Link>
      <h1 className="text-4xl">{format(t.restaurants.page, { name: branch.name })}</h1>
      <p className="mt-1 text-lg">{branch.city}</p>
      <p className="mt-2">
        <OpenStatus branch={branch} locale={lang} text={t.branch} days={t.days} />
      </p>
      <p className="mt-1 text-sm">
        {branch.delivery ? t.restaurants.delivery : t.restaurants.pickupOnly}
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <OrderHere
          branch={branch.slug}
          locale={lang}
          label={format(t.restaurants.order, { name: branch.name })}
        />
        <Link
          href={`/${lang}/reserver/`}
          className="inline-flex min-h-12 items-center rounded-full border-2 border-bleu px-6 font-semibold text-bleu"
        >
          {t.restaurants.book}
        </Link>
      </div>

      <section className="mt-8 rounded-3xl bg-white p-5">
        <h2 className="text-2xl">{t.restaurants.hours}</h2>
        {!branch.hoursConfirmed && <p className="mt-1 text-sm">{t.restaurants.toConfirm}</p>}
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
          {WEEK.map((day) => {
            const span = branch.hours[day];
            return (
              <div key={day} className="contents">
                <dt className="capitalize">{dayName(day)}</dt>
                <dd>
                  {span
                    ? `${formatHourString(span[0], lang)} – ${formatHourString(span[1], lang)}`
                    : t.restaurants.closed}
                </dd>
              </div>
            );
          })}
        </dl>
      </section>

      <section className="mt-4 flex flex-col items-start gap-3 rounded-3xl bg-white p-5">
        <a
          href={branch.mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center font-semibold text-bleu underline underline-offset-4"
        >
          {t.restaurants.map}
        </a>
        {!branch.whatsapp && <p className="text-sm">{t.restaurants.phoneToConfirm}</p>}
        <WhatsAppLink
          href={recipient.ok ? whatsappUrl(recipient.number, helloMessage(branch)) : null}
          label={t.restaurants.contact}
          variant="secondary"
          reason={
            recipient.ok
              ? undefined
              : t.whatsapp[
                  recipient.reason === "demo-number-missing"
                    ? "demoNumberMissing"
                    : "branchNumberMissing"
                ]
          }
        />
        <p className="text-sm">{t.restaurants.photosSoon}</p>
      </section>
    </main>
  );
}
