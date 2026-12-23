import Link from "next/link";
import { FoodVideo } from "@/components/ui/food-video";
import { home } from "@/content/home";
import type { Dictionary } from "@/content/i18n/fr";
import type { Locale } from "@/lib/i18n";
import { GrowOnEnter } from "./grow-on-enter";

type Props = {
  locale: Locale;
  text: Dictionary["home"]["events"] & { video: { pause: string; play: string } };
};

/**
 * Teams and parties: a night-blue band with fish grilling over charcoal, running to the left
 * edge; it starts inset and grows to its full size as it comes on screen. Then two short
 * questions and one button.
 */
export function EventsBand({ locale, text }: Props) {
  return (
    <section aria-labelledby="events-title" data-tone="nuit" className="bg-nuit text-nappe">
      <div className="bleed-grid">
        <GrowOnEnter className="relative col-[full] aspect-4/3 lg:col-[full-start/7] lg:row-start-1 lg:aspect-auto lg:min-h-[36rem]">
          <FoodVideo
            videoKey={home.events.video}
            posterKey={home.events.photo}
            locale={locale}
            sizes="(min-width: 1024px) 50vw, 100vw"
            text={text.video}
            className="absolute inset-0"
          />
        </GrowOnEnter>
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
