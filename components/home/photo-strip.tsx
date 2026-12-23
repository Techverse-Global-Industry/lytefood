"use client";

import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { useEffect, useRef } from "react";
import { Photo } from "@/components/ui/photo";
import { home } from "@/content/home";
import type { Locale } from "@/lib/i18n";
import { motionLibrary } from "@/lib/motion";
import { FINE_POINTER, MOTION_OK } from "@/lib/motion-tokens";

/** How far the row moves sideways while the page scrolls past it, in pixels */
const DRIFT = 240;

type Props = { locale: Locale; text: { label: string; drag: string } };

/**
 * A wide row of photos between the menu and the restaurants. It moves sideways as the page
 * scrolls; on laptops it can be dragged and glides to a stop, with a small "Glisser" label beside
 * the pointer, and on phones it scrolls with a finger, the next photo peeking in. The keyboard
 * scrolls it with the arrow keys once it has focus.
 */
export function PhotoStrip({ locale, text }: Props) {
  const scroller = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const area = scroller.current;
    const row = track.current;
    const hint = label.current;
    if (!area || !row || !hint) return;
    const { gsap } = motionLibrary();
    gsap.registerPlugin(Draggable, InertiaPlugin);
    const media = gsap.matchMedia();

    media.add(MOTION_OK, () => {
      gsap.fromTo(
        row,
        { x: 0 },
        {
          x: -DRIFT,
          ease: "none",
          scrollTrigger: { trigger: area, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    });

    media.add({ fine: FINE_POINTER, moving: MOTION_OK }, (context) => {
      const { fine, moving } = context.conditions as { fine: boolean; moving: boolean };
      if (!fine) return;
      const [drag] = Draggable.create(area, {
        type: "scrollLeft",
        inertia: moving,
        cursor: "grab",
        activeCursor: "grabbing",
        // Clicks on a photo still work after a small wobble
        minimumMovement: 6,
      });
      const toX = gsap.quickTo(hint, "x", { duration: 0.35, ease: "table" });
      const toY = gsap.quickTo(hint, "y", { duration: 0.35, ease: "table" });
      const follow = (event: PointerEvent) => {
        toX(event.clientX + 18);
        toY(event.clientY + 18);
      };
      const enter = (event: PointerEvent) => {
        gsap.set(hint, { x: event.clientX + 18, y: event.clientY + 18 });
        gsap.to(hint, { autoAlpha: 1, duration: 0.15 });
      };
      const leave = () => gsap.to(hint, { autoAlpha: 0, duration: 0.15 });
      area.addEventListener("pointerenter", enter);
      area.addEventListener("pointermove", follow);
      area.addEventListener("pointerleave", leave);
      return () => {
        drag?.kill();
        area.removeEventListener("pointerenter", enter);
        area.removeEventListener("pointermove", follow);
        area.removeEventListener("pointerleave", leave);
        gsap.set(hint, { autoAlpha: 0 });
      };
    });

    return () => media.revert();
  }, []);

  return (
    <div className="pb-section">
      <section
        ref={scroller}
        aria-label={text.label}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling row must take focus, so the arrow keys can move it
        tabIndex={0}
        className="overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <ul ref={track} className="flex w-max gap-3 px-(--spacing-gutter) md:gap-5">
          {home.strip.map((photo) => (
            <li
              key={photo.key}
              className="relative h-72 shrink-0 overflow-hidden rounded-photo md:h-[22rem] lg:h-[26rem]"
              style={{ aspectRatio: photo.shape }}
            >
              <Photo
                mediaKey={photo.key}
                locale={locale}
                sizes="(min-width: 1024px) 420px, 290px"
                aspect="fill"
                className="absolute inset-0"
              />
            </li>
          ))}
        </ul>
      </section>
      <span
        ref={label}
        aria-hidden="true"
        className="pointer-events-none invisible fixed top-0 left-0 z-50 rounded-control bg-bois px-3 py-1.5 font-medium text-nappe text-small opacity-0"
      >
        {text.drag}
      </span>
    </div>
  );
}
