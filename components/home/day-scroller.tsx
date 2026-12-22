"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { MomentTabs } from "@/components/shop/moment-tabs";
import type { Ingredient } from "@/components/three/day/dish-slot";
import { StageLoader } from "@/components/three/stage-loader";
import type { Dictionary } from "@/content/i18n/fr";
import { format, type Locale } from "@/lib/i18n";
import { currentMoment } from "@/lib/moment";
import { dayFrom } from "@/lib/three/scenes";
import type { Moment } from "@/lib/types";

/** Space kept above a scene's words when they do not fill the open space. */
const BREATHING_ROOM = 16;
/** Longest a jump between scenes may take before scrolling is followed again. */
const JUMP_MS = 1200;

/**
 * Where to scroll so a scene's words sit in the middle of the open space: below the 3D stage on
 * phones, where it sticks to the top, and the whole height beside it on wider screens.
 */
function jumpTarget(panel: HTMLElement, stage: HTMLElement | null): number {
  const first = panel.firstElementChild;
  const last = panel.lastElementChild;
  if (!first || !last) return panel.offsetTop;
  const words = {
    top: first.getBoundingClientRect().top,
    bottom: last.getBoundingClientRect().bottom,
  };
  const panelBox = panel.getBoundingClientRect();
  const stageBox = stage?.getBoundingClientRect();
  const stageAbove =
    stageBox !== undefined && stageBox.left < panelBox.right && stageBox.right > panelBox.left;
  const openTop = stageAbove && stage ? stage.offsetHeight : 0;
  const bar = document.querySelector<HTMLElement>("[data-bottom-bar]")?.offsetHeight ?? 0;
  const open = window.innerHeight - bar - openTop;
  const height = words.bottom - words.top;
  const offset = openTop + Math.max(BREATHING_ROOM, (open - height) / 2);
  return window.scrollY + words.top - offset;
}

type Props = {
  locale: Locale;
  /** "Poisson frit · 5 000 FCFA" for each scene's dish */
  captions: Record<Moment, string>;
  /** The midday plate's price, for the ingredient labels */
  platePrice: string;
  text: Dictionary["home"] & { moments: Dictionary["moments"]; momentsLabel: string };
};

/**
 * The table through one day in Cotonou. It starts at the scene matching the time, then follows
 * the day as the page scrolls; the moment buttons jump straight to a scene.
 */
export function DayScroller({ locale, captions, platePrice, text }: Props) {
  const [order, setOrder] = useState<Moment[]>(() => dayFrom("midi"));
  const [moment, setMoment] = useState<Moment>("midi");
  /** The headline reveal plays on changes of scene, not on arrival, where the 3D opening moves. */
  const [reveal, setReveal] = useState(false);
  const current = useRef<Moment>("midi");
  const [ingredient, setIngredient] = useState<Ingredient | null>(null);
  const panels = useRef<(HTMLElement | null)[]>([]);
  const stage = useRef<HTMLDivElement | null>(null);
  /** Set while a moment button scrolls the page, so scenes passed on the way are not shown. */
  const jump = useRef({ id: 0, active: false });

  useEffect(() => {
    const start = currentMoment(new Date());
    setOrder(dayFrom(start));
    current.current = start;
    setMoment(start);
  }, []);

  const show = useCallback((next: Moment) => {
    if (next !== current.current) setReveal(true);
    current.current = next;
    setMoment(next);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const next = (entry.target as HTMLElement).dataset.moment as Moment | undefined;
          if (entry.isIntersecting && next && !jump.current.active) show(next);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const panel of panels.current) if (panel) observer.observe(panel);
    return () => observer.disconnect();
  }, [show]);

  useEffect(() => {
    if (moment !== "midi") setIngredient(null);
  }, [moment]);

  const goTo = (next: Moment) => {
    show(next);
    const panel = panels.current[order.indexOf(next)];
    if (!panel) return;
    const id = jump.current.id + 1;
    jump.current = { id, active: true };
    const release = () => {
      if (jump.current.id === id) jump.current.active = false;
    };
    window.addEventListener("scrollend", release, { once: true });
    window.setTimeout(release, JUMP_MS);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: jumpTarget(panel, stage.current),
      behavior: still ? "instant" : "smooth",
    });
  };

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <div
        ref={stage}
        className="sticky top-0 z-10 -mx-4 bg-fond px-4 pt-2 pb-3 md:top-4 md:order-2 md:col-span-2 md:mx-0 md:self-start md:px-0"
      >
        <div className="relative h-[42vh] md:h-[68vh]">
          <StageLoader locale={locale} moment={moment} onIngredient={setIngredient} />
          {ingredient && (
            <p
              role="status"
              className="absolute inset-x-3 bottom-3 rounded-full bg-white/95 px-4 py-2 text-center font-semibold shadow"
            >
              {format(text.ingredients.plate, {
                item: text.ingredients[ingredient],
                price: platePrice,
              })}
            </p>
          )}
        </div>
        <div className="mt-3">
          <MomentTabs
            value={moment}
            onChange={goTo}
            label={text.momentsLabel}
            names={text.moments}
          />
        </div>
      </div>

      <div className="flex flex-col md:order-1">
        {order.map((each, index) => {
          const scene = text.scenes[each];
          const Heading = index === 0 ? "h1" : "h2";
          return (
            <section
              // Slots stay in place when the order follows the time, so nothing jumps.
              // biome-ignore lint/suspicious/noArrayIndexKey: see above
              key={index}
              ref={(panel) => {
                panels.current[index] = panel;
              }}
              data-moment={each}
              className="flex min-h-[55vh] flex-col justify-center gap-4 py-8 md:min-h-[70vh]"
            >
              <Heading
                data-reveal={reveal && each === moment ? "on" : undefined}
                className="text-balance text-4xl leading-tight tracking-tight md:text-5xl"
              >
                <span className="headline-line">
                  <span>{scene.title}</span>
                </span>{" "}
                <span className="headline-line text-bois">
                  <span>{scene.line}</span>
                </span>
              </Heading>
              <p>{captions[each]}</p>
              {each === "midi" && <p className="text-sm">{text.turnHint}</p>}
              <Link
                href={`/${locale}/menu/`}
                className="inline-flex min-h-12 items-center self-start rounded-full bg-braise px-6 font-semibold text-white"
              >
                {text.menuButton}
              </Link>
            </section>
          );
        })}
      </div>
    </div>
  );
}
