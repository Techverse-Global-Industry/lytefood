"use client";

import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TABLE_BEZIER } from "./motion-tokens";

let registered = false;

/**
 * GSAP with ScrollTrigger and the "table" ease, registered once in the browser. ScrollTrigger
 * ignores the phone's address bar showing and hiding, so pinned scenes never jump.
 */
export function motionLibrary(): { gsap: typeof gsap; ScrollTrigger: typeof ScrollTrigger } {
  if (!registered && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger, CustomEase);
    CustomEase.create("table", TABLE_BEZIER.join(","));
    ScrollTrigger.config({ ignoreMobileResize: true });
    registered = true;
  }
  return { gsap, ScrollTrigger };
}
