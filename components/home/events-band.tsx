import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { home } from "@/content/home";
import type { Dictionary } from "@/content/i18n/fr";
import type { Locale } from "@/lib/i18n";

type Props = { locale: Locale; text: Dictionary["home"]["events"] };

/**
 * Teams and parties: a night-blue band with one large photo running to the left edge, two short
 * questions, and one button.
 */
export function EventsBand({ locale, text }: Props) {
  return (
    <section aria-labelledby="events-title" data-tone="nuit" className="bg-nuit text-nappe">
      <div className="bleed-grid">
        <div className="relative col-[full] aspect-4/3 lg:col-[full-start/7] lg:row-start-1 lg:aspect-auto lg:min-h-[36rem]">
          <Photo
            mediaKey={home.events.photo}
            locale={locale}
            sizes="(min-width: 1024px) 50vw, 100vw"
            aspect="fill"
            backdrop="nuit"
            className="absolute inset-0"
          />
        </div>
        <div className="col-[content] flex flex-col items-start gap-6 py-section lg:col-[8/content-end] lg:row-start-1 lg:justify-center lg:gap-8">
          <h2 id="events-title" className="text-title">
            <span className="block">{text.titleStart}</span>
            <span className="block">{text.titleEnd}</span>
          </h2>
          <p className="measure text-nappe/80">{text.text}</p>
          <Link href={`/${locale}/evenements/`} className="button button-ananas">
            {text.button}
          </Link>
        </div>
      </div>
      {/* Ends the band before the footer, which is night blue too */}
      <div className="page">
        <hr className="border-nappe/15" />
      </div>
    </section>
  );
}
