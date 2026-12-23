import { AddButton } from "@/components/shop/add-button";
import { Photo } from "@/components/ui/photo";
import { home } from "@/content/home";
import type { Dictionary } from "@/content/i18n/fr";
import type { Locale } from "@/lib/i18n";
import { getDish, lowestPrice } from "@/lib/menu";
import { formatPrice } from "@/lib/money";
import { DayStage } from "./day-stage";

type Props = {
  locale: Locale;
  text: {
    day: Dictionary["home"]["day"];
    moments: Dictionary["moments"];
    add: Parameters<typeof AddButton>[0]["text"];
  };
};

/**
 * A day at LYTE: each moment fills the screen with one photo, one line, and the dish to add.
 * This is also how it stays with reduced motion: four photo sections, one after the other.
 * The small time labels show where you are in the day; a tap jumps to that moment.
 */
export function DayAtLyte({ locale, text }: Props) {
  const steps = home.day.flatMap((step) => {
    const dish = getDish(step.dish);
    return dish ? [{ ...step, dish }] : [];
  });

  return (
    <section aria-labelledby="day-title" data-tone="nuit" className="bg-nuit text-nappe">
      <h2 id="day-title" className="sr-only">
        {text.day.title}
      </h2>
      <DayStage
        moments={steps.map((step) => step.moment)}
        names={text.moments}
        label={text.day.title}
      >
        {steps.map((step) => (
          <article
            key={step.moment}
            id={`jour-${step.moment}`}
            aria-labelledby={`jour-${step.moment}-line`}
            className="day-moment flex min-h-[88svh] flex-col overflow-hidden lg:min-h-svh"
          >
            {/* Slides against the moment as it opens, so the photo seems to stay put */}
            <div className="day-inner relative isolate flex flex-1 flex-col justify-end">
              <Photo
                mediaKey={step.photo}
                locale={locale}
                sizes="100vw"
                aspect="fill"
                backdrop="nuit"
                className="day-photo absolute inset-0 -z-10"
              />
              {/* Darkens the bottom of the photo, where the words sit, to keep them readable */}
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-linear-to-t from-bois/90 via-bois/60 via-55% to-transparent"
              />

              <div className="day-text page flex flex-col gap-5 pb-14 lg:gap-7 lg:pb-20">
                {/* Mouse and touch can jump between moments; the page reads in order without them */}
                <p aria-hidden="true" className="day-labels flex gap-6 font-medium text-small">
                  {steps.map((each) => (
                    <a
                      key={each.moment}
                      href={`#jour-${each.moment}`}
                      tabIndex={-1}
                      className={`inline-flex min-h-11 items-center ${
                        each.moment === step.moment
                          ? "text-nappe"
                          : "text-nappe/75 hover:text-nappe"
                      }`}
                    >
                      <span
                        className={each.moment === step.moment ? "link-line [--rest:100%]" : ""}
                      >
                        {text.moments[each.moment]}
                      </span>
                    </a>
                  ))}
                </p>
                <h3 id={`jour-${step.moment}-line`} className="max-w-[13ch] text-hero">
                  {text.day.lines[step.moment]}
                </h3>
                <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
                  <p className="flex items-baseline gap-3">
                    <span className="font-display text-dish">{step.dish.name[locale]}</span>
                    <span className="text-nappe/80 tabular-nums">
                      {formatPrice(lowestPrice(step.dish), locale)}
                    </span>
                  </p>
                  <AddButton
                    dish={step.dish}
                    locale={locale}
                    text={text.add}
                    className="button button-ananas min-w-32"
                  />
                </div>
              </div>
            </div>
          </article>
        ))}
      </DayStage>
    </section>
  );
}
