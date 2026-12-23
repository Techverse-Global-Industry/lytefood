"use client";

import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { motionLibrary } from "@/lib/motion";
import { MOTION_OK } from "@/lib/motion-tokens";
import type { Moment } from "@/lib/types";

/** Screens of scrolling for each change of moment: three in all on laptops, two on phones */
const SCREENS_PER_CHANGE = { wide: 1, phone: 2 / 3 };
/** How much the current photo grows while the next one opens */
const ZOOM = 1.08;

type Props = {
  moments: Moment[];
  names: Record<Moment, string>;
  label: string;
  children: ReactNode;
};

/**
 * Turns the moments of the day into one full-screen scene that stays in place while the page
 * scrolls: each new photo opens upward from the bottom edge, like a plate set on the table, while
 * the one before it grows slightly. Small time labels show the progress, and a tap jumps to a
 * moment. Reaching a moment's button with the keyboard scrolls it into view. With reduced
 * motion, or without JavaScript, the moments stay as photo sections one after the other.
 */
export function DayStage({ moments, names, label, children }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const jump = useRef<(index: number, smooth: boolean) => void>(() => {});

  // A layout effect, so the scene is undone before React removes it from the page
  useLayoutEffect(() => {
    const root = stage.current;
    if (!root) return;
    const { gsap, ScrollTrigger } = motionLibrary();
    const media = gsap.matchMedia();

    media.add(
      {
        phone: `${MOTION_OK} and (max-width: 47.99rem)`,
        wide: `${MOTION_OK} and (min-width: 48rem)`,
      },
      (context) => {
        const { phone } = context.conditions as { phone: boolean };
        const scenes = gsap.utils.toArray<HTMLElement>(".day-moment", root);
        const changes = scenes.length - 1;
        if (changes < 1) return;
        root.dataset.pinned = "";
        let current = 0;

        const timeline = gsap.timeline({
          defaults: { duration: 1 },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: () =>
              `+=${window.innerHeight * SCREENS_PER_CHANGE[phone ? "phone" : "wide"] * changes}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            snap: {
              snapTo: 1 / changes,
              // The nearest moment in the direction of travel, so a quick flick never skips one
              inertia: false,
              duration: { min: 0.25, max: 0.6 },
              delay: 0.1,
              ease: "table",
            },
            onUpdate: (self) => {
              const index = Math.round(self.progress * changes);
              if (index !== current) {
                current = index;
                setActive(index);
              }
            },
          },
        });
        // Each moment opens upward from the bottom edge: the frame rises while its contents slide
        // down by as much, which looks like a reveal and moves only layers, never repaints them
        scenes.forEach((scene, index) => {
          if (index === 0) return;
          timeline.fromTo(scene, { yPercent: 100 }, { yPercent: 0, ease: "table" }, index - 1);
          const inner = scene.querySelector(".day-inner");
          if (inner)
            timeline.fromTo(inner, { yPercent: -100 }, { yPercent: 0, ease: "table" }, index - 1);
          const before = scenes[index - 1]?.querySelector(".day-photo");
          if (before)
            timeline.fromTo(before, { scale: 1 }, { scale: ZOOM, ease: "none" }, index - 1);
        });

        const trigger = timeline.scrollTrigger;
        const place = (index: number) =>
          trigger ? trigger.start + (trigger.end - trigger.start) * (index / changes) : 0;
        jump.current = (index, smooth) =>
          window.scrollTo({ top: place(index), behavior: smooth ? "smooth" : "auto" });
        const showFocused = (event: FocusEvent) => {
          const index = scenes.findIndex((scene) => scene.contains(event.target as Node));
          if (index >= 0 && index !== current) jump.current(index, false);
        };
        root.addEventListener("focusin", showFocused);
        // Everything below moved down by the length of the scene
        ScrollTrigger.refresh();

        return () => {
          root.removeEventListener("focusin", showFocused);
          delete root.dataset.pinned;
          jump.current = () => {};
          setActive(0);
        };
      },
    );

    return () => media.revert();
  }, []);

  return (
    // The scene is pinned inside this frame, so React can always remove the frame cleanly
    <div>
      <div ref={stage} className="day-stage relative">
        {children}
        <nav
          aria-label={label}
          className="day-nav absolute inset-x-0 top-0 z-20 bg-linear-to-b from-bois/70 to-transparent pt-[calc(var(--header-height)+0.75rem)] pb-12"
        >
          <ol className="page flex gap-6 font-medium text-small">
            {moments.map((moment, index) => (
              <li key={moment}>
                <button
                  type="button"
                  aria-current={index === active ? "step" : undefined}
                  onClick={() => jump.current(index, true)}
                  className={`inline-flex min-h-11 items-center transition-colors duration-150 ease-table ${
                    index === active ? "text-nappe" : "text-nappe/75 hover:text-nappe"
                  }`}
                >
                  <span className={`link-line link-nav ${index === active ? "[--rest:100%]" : ""}`}>
                    {names[moment]}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </div>
  );
}
