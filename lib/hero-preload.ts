import { getImageProps } from "next/image";
import { home } from "@/content/home";
import { getMedia } from "./media";
import { MOMENTS } from "./moment";
import type { Moment } from "./types";

/** The sizes the hero photos are drawn at; the preload must ask for the very same files */
export const HERO_SIZES = "(min-width: 1024px) 60vw, 100vw";
export const HERO_QUALITY = 70;

type Preload = { srcset: string; sizes: string };

/** The image files of each moment's hero photo, as the photo itself will ask for them. */
export function heroPreloads(): Record<Moment, Preload> {
  return Object.fromEntries(
    MOMENTS.map((moment) => {
      const slot = getMedia(home.heroPhotos[moment]);
      const { props } = getImageProps({
        src: slot.file ?? "",
        alt: "",
        fill: true,
        sizes: HERO_SIZES,
        quality: HERO_QUALITY,
      });
      return [moment, { srcset: props.srcSet ?? "", sizes: props.sizes ?? HERO_SIZES }];
    }),
  ) as Record<Moment, Preload>;
}

/**
 * An inline script for the page head, after the moment script: on the home page, asks the
 * browser to fetch the hero photo of the moment first, before the photos further down. The hero
 * holds one photo per moment and only the visible one loads, so it cannot be named in advance.
 */
export function heroPreloadScript(preloads: Record<Moment, Preload>): string {
  return [
    "(function(){",
    "if(!/^\\/(fr|en)\\/?$/.test(window.location.pathname))return;",
    `var p=${JSON.stringify(preloads)}[document.documentElement.dataset.moment];`,
    "if(!p)return;",
    'var l=document.createElement("link");',
    'l.rel="preload";l.as="image";',
    'l.setAttribute("imagesrcset",p.srcset);l.setAttribute("imagesizes",p.sizes);',
    'l.setAttribute("fetchpriority","high");',
    "document.head.appendChild(l);",
    "})();",
  ].join("");
}
