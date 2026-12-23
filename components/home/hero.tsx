import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { home } from "@/content/home";
import type { Dictionary } from "@/content/i18n/fr";
import { openingScript } from "@/lib/hero-opening";
import type { Locale } from "@/lib/i18n";
import { MOMENTS, momentScript } from "@/lib/moment";
import { MomentMark } from "./moment-mark";

type Props = {
  locale: Locale;
  text: Pick<Dictionary["home"], "hero" | "menuButton" | "book">;
};

/**
 * Night blue, the headline on the left five columns, and the photo of the moment on the right
 * seven, reaching the top and right edges. It sits on the table line, the orange bar of the logo.
 * On phones the photo comes first, at about half the screen, then the words and the button.
 */
export function Hero({ locale, text }: Props) {
  return (
    <section data-tone="nuit" className="bg-nuit text-nappe">
      {/* Runs while the page loads, before the photos below are drawn */}
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed script built from our own constants */}
      <script dangerouslySetInnerHTML={{ __html: momentScript() + openingScript() }} />
      <MomentMark />

      <div className="bleed-grid lg:min-h-[clamp(36rem,calc(100svh-6.5rem),60rem)]">
        <div className="opening-photo relative col-[full] h-[48svh] min-h-64 lg:col-[7/full-end] lg:row-start-1 lg:h-auto">
          {MOMENTS.map((moment) => (
            <div key={moment} data-moment={moment} className="hero-photo absolute inset-0">
              <Photo
                mediaKey={home.heroPhotos[moment]}
                locale={locale}
                sizes="(min-width: 1024px) 60vw, 100vw"
                aspect="fill"
                backdrop="nuit"
                priority
                className="absolute inset-0"
              />
            </div>
          ))}
          {/* Keeps the header readable where it lies over the photo */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-36 bg-linear-to-b from-nuit/70 to-transparent"
          />
        </div>

        <div className="col-[content] flex flex-col justify-center gap-6 pt-7 pb-9 lg:col-[content-start/7] lg:row-start-1 lg:gap-8 lg:pt-(--header-height) lg:pr-14 lg:pb-16">
          <h1 className="text-hero">
            <span className="opening-line block">
              <span className="block">{text.hero.titleStart}</span>
            </span>
            <span className="opening-line block">
              <span className="block">{text.hero.titleEnd}</span>
            </span>
          </h1>
          <p className="measure text-nappe/80">{text.hero.intro}</p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link href={`/${locale}/menu/`} className="button button-ananas">
              {text.menuButton}
            </Link>
            <Link
              href={`/${locale}/reserver/`}
              className="inline-flex min-h-11 items-center font-medium"
            >
              <span className="link-line">{text.book}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* The table line: the orange bar of the logo, drawn once on the page */}
      <div aria-hidden="true" className="opening-table h-1.5 bg-orange-table" />
    </section>
  );
}
