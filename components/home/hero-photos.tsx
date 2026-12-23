"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Photo } from "@/components/ui/photo";
import { HERO_SIZES } from "@/lib/hero-preload";
import type { Locale } from "@/lib/i18n";
import { currentMoment, MOMENTS } from "@/lib/moment";
import { motionLibrary } from "@/lib/motion";
import { DURATION, FINE_POINTER, MOTION_OK } from "@/lib/motion-tokens";
import type { Moment } from "@/lib/types";

/** How far the photo follows the pointer, in pixels */
const DRIFT = 12;
/** How much the photo grows while the hero scrolls away */
const ZOOM_AWAY = 1.08;
/** A sideways swipe at least this long, in pixels, changes the photo */
const SWIPE = 40;
/** Longest wait for the next photo before the wipe starts anyway, over its blurred copy */
const LOAD_WAIT_MS = 1200;

type Props = {
  locale: Locale;
  photos: Record<Moment, string>;
  text: { label: string; moments: Record<Moment, string> };
};

type Change = { from: Moment; to: Moment; direction: 1 | -1 };

/** Starts loading a hidden photo of the hero; hidden lazy photos never load on their own. */
function warm(frame: HTMLElement | null | undefined): void {
  const image = frame?.querySelector("img");
  if (image && image.loading !== "eager") image.loading = "eager";
}

/** Fast enough to load the other moments' photos in the background, and not saving data */
function roomToSpare(): boolean {
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
  ).connection;
  return (
    !connection?.saveData && !["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "")
  );
}

function loaded(frame: HTMLElement): Promise<void> {
  const image = frame.querySelector("img");
  if (!image || image.complete) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => resolve();
    image.addEventListener("load", done, { once: true });
    image.addEventListener("error", done, { once: true });
    window.setTimeout(done, LOAD_WAIT_MS);
  });
}

/**
 * The four photos of the hero, one per moment; before React starts, CSS shows the one of the
 * moment named by the inline script. Then small time labels, or a sideways swipe on phones,
 * change the photo with a wipe. The photo follows a mouse by a few pixels and grows slightly as
 * the page scrolls away. With reduced motion the photo changes at once and nothing drifts.
 */
export function HeroPhotos({ locale, photos, text }: Props) {
  const zoom = useRef<HTMLDivElement>(null);
  const drift = useRef<HTMLDivElement>(null);
  const frames = useRef<Partial<Record<Moment, HTMLDivElement | null>>>({});
  const [shown, setShown] = useState<Moment | null>(null);
  const [change, setChange] = useState<Change | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const stepRef = useRef<(by: 1 | -1) => void>(() => {});

  useEffect(() => {
    const named = document.documentElement.dataset.moment as Moment | undefined;
    setShown(named && MOMENTS.includes(named) ? named : currentMoment(new Date()));
    // Once the page has settled, the other moments load quietly, so a change of moment is instant
    if (!roomToSpare()) return;
    const timer = window.setTimeout(() => {
      for (const frame of Object.values(frames.current)) warm(frame);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, []);

  // A sideways swipe changes the photo, as the labels do; vertical moves still scroll the page
  useEffect(() => {
    const area = stage.current;
    if (!area) return;
    let start: { x: number; y: number } | null = null;
    const down = (event: PointerEvent) => {
      start = { x: event.clientX, y: event.clientY };
    };
    const up = (event: PointerEvent) => {
      if (!start) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      start = null;
      if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy) * 1.5)
        stepRef.current(dx < 0 ? 1 : -1);
    };
    const cancel = () => {
      start = null;
    };
    // A mouse dragging the photo would otherwise pick up the image itself
    const noDrag = (event: DragEvent) => event.preventDefault();
    area.addEventListener("pointerdown", down);
    area.addEventListener("pointerup", up);
    area.addEventListener("pointercancel", cancel);
    area.addEventListener("dragstart", noDrag);
    return () => {
      area.removeEventListener("pointerdown", down);
      area.removeEventListener("pointerup", up);
      area.removeEventListener("pointercancel", cancel);
      area.removeEventListener("dragstart", noDrag);
    };
  }, []);

  useEffect(() => {
    const zoomLayer = zoom.current;
    const driftLayer = drift.current;
    const hero = driftLayer?.closest("section");
    if (!zoomLayer || !driftLayer || !hero) return;
    const { gsap } = motionLibrary();
    const media = gsap.matchMedia();

    media.add(MOTION_OK, () => {
      gsap.fromTo(
        zoomLayer,
        { scale: 1 },
        {
          scale: ZOOM_AWAY,
          ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
        },
      );
    });

    media.add(`${MOTION_OK} and ${FINE_POINTER}`, () => {
      // A little larger than its frame, so the edges never show while it drifts
      gsap.set(driftLayer, { scale: 1.04 });
      const toX = gsap.quickTo(driftLayer, "x", { duration: 0.8, ease: "table" });
      const toY = gsap.quickTo(driftLayer, "y", { duration: 0.8, ease: "table" });
      const follow = (event: PointerEvent) => {
        const box = hero.getBoundingClientRect();
        toX(-((event.clientX - box.left) / box.width - 0.5) * 2 * DRIFT);
        toY(-((event.clientY - box.top) / box.height - 0.5) * 2 * DRIFT);
      };
      const settle = () => {
        toX(0);
        toY(0);
      };
      hero.addEventListener("pointermove", follow);
      hero.addEventListener("pointerleave", settle);
      return () => {
        hero.removeEventListener("pointermove", follow);
        hero.removeEventListener("pointerleave", settle);
      };
    });

    return () => media.revert();
  }, []);

  // The incoming photo starts closed, before it is drawn, so it never flashes in whole
  useLayoutEffect(() => {
    if (!change) return;
    const frame = frames.current[change.to];
    if (frame)
      frame.style.clipPath = change.direction > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
  }, [change]);

  useEffect(() => {
    if (!change) return;
    const frame = frames.current[change.to];
    if (!frame) return;
    const { gsap } = motionLibrary();
    const still = !window.matchMedia(MOTION_OK).matches;
    let tween: gsap.core.Tween | undefined;
    let cancelled = false;
    const finish = () => {
      frame.style.clipPath = "";
      setChange((now) => (now === change ? null : now));
    };
    if (still) finish();
    else
      void loaded(frame).then(() => {
        if (cancelled) return;
        tween = gsap.to(frame, {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: DURATION.reveal,
          ease: "table",
          onComplete: finish,
        });
      });
    return () => {
      cancelled = true;
      tween?.kill();
      frame.style.clipPath = "";
    };
  }, [change]);

  const show = (next: Moment) => {
    if (!shown || next === shown) return;
    setChange({
      from: shown,
      to: next,
      direction: MOMENTS.indexOf(next) > MOMENTS.indexOf(shown) ? 1 : -1,
    });
    setShown(next);
  };

  const step = (by: 1 | -1) => {
    if (!shown) return;
    const index = (MOMENTS.indexOf(shown) + by + MOMENTS.length) % MOMENTS.length;
    const next = MOMENTS[index];
    if (next) show(next);
  };

  stepRef.current = step;

  const visible = (moment: Moment) => moment === shown || moment === change?.from;

  return (
    <div
      ref={stage}
      data-live={shown ? "" : undefined}
      className="hero-photos absolute inset-0 touch-pan-y"
    >
      <div ref={zoom} className="absolute inset-0">
        <div ref={drift} className="absolute inset-0">
          {MOMENTS.map((moment) => (
            <div
              key={moment}
              ref={(frame) => {
                frames.current[moment] = frame;
              }}
              data-moment={moment}
              data-shown={visible(moment) ? "" : undefined}
              className={`hero-photo absolute inset-0 ${moment === change?.to ? "z-10" : ""}`}
            >
              <Photo
                mediaKey={photos[moment]}
                locale={locale}
                sizes={HERO_SIZES}
                aspect="fill"
                backdrop="nuit"
                priority
                className="absolute inset-0"
              />
            </div>
          ))}
        </div>
      </div>

      {shown && (
        <div className="absolute inset-x-0 bottom-0 z-20 bg-linear-to-t from-nuit/70 to-transparent pt-16">
          <fieldset className="flex justify-start gap-5 px-(--spacing-gutter) pb-3 lg:justify-end lg:gap-7 lg:pb-5">
            <legend className="sr-only">{text.label}</legend>
            {MOMENTS.map((moment) => (
              <button
                key={moment}
                type="button"
                aria-pressed={moment === shown}
                onClick={() => show(moment)}
                // Pointing at a label already starts loading its photo
                onPointerEnter={() => warm(frames.current[moment])}
                onFocus={() => warm(frames.current[moment])}
                className={`inline-flex min-h-11 items-center font-medium text-small transition-colors duration-150 ease-table ${
                  moment === shown ? "text-nappe" : "text-nappe/75 hover:text-nappe"
                }`}
              >
                <span className={`link-line link-nav ${moment === shown ? "[--rest:100%]" : ""}`}>
                  {text.moments[moment]}
                </span>
              </button>
            ))}
          </fieldset>
        </div>
      )}
    </div>
  );
}
