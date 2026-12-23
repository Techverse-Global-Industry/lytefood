"use client";

import { useEffect, useRef } from "react";
import { Photo } from "@/components/ui/photo";
import type { Locale } from "@/lib/i18n";
import { MOMENTS } from "@/lib/moment";
import { motionLibrary } from "@/lib/motion";
import { FINE_POINTER, MOTION_OK } from "@/lib/motion-tokens";
import type { Moment } from "@/lib/types";

/** How far the photo follows the pointer, in pixels */
const DRIFT = 12;
/** How much the photo grows while the hero scrolls away */
const ZOOM_AWAY = 1.08;

type Props = { locale: Locale; photos: Record<Moment, string> };

/**
 * The four photos of the hero, one per moment; CSS shows the one of the moment named before the
 * first paint. The photo follows a mouse by a few pixels and grows slightly as the page scrolls
 * away from it. Nothing moves with reduced motion or on touch screens.
 */
export function HeroPhotos({ locale, photos }: Props) {
  const zoom = useRef<HTMLDivElement>(null);
  const drift = useRef<HTMLDivElement>(null);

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

  return (
    <div ref={zoom} className="absolute inset-0">
      <div ref={drift} className="absolute inset-0">
        {MOMENTS.map((moment) => (
          <div key={moment} data-moment={moment} className="hero-photo absolute inset-0">
            <Photo
              mediaKey={photos[moment]}
              locale={locale}
              sizes="(min-width: 1024px) 60vw, 100vw"
              aspect="fill"
              backdrop="nuit"
              priority
              className="absolute inset-0"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
