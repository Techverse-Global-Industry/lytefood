"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { motionLibrary } from "@/lib/motion";
import { MOTION_OK } from "@/lib/motion-tokens";

/**
 * A photo frame that starts inset and grows to its full size as it comes on screen, following
 * the scroll. Without JavaScript or with reduced motion it is simply full size.
 */
export function GrowOnEnter({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const { gsap } = motionLibrary();
    const media = gsap.matchMedia();
    media.add(MOTION_OK, () => {
      gsap.fromTo(
        element,
        { clipPath: "inset(10% 12% 10% 12% round 4px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          ease: "none",
          scrollTrigger: { trigger: element, start: "top bottom", end: "top 35%", scrub: 0.5 },
        },
      );
    });
    return () => media.revert();
  }, []);

  return (
    <div ref={frame} className={className}>
      {children}
    </div>
  );
}
