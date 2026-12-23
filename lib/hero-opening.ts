/** Remembered for the visit, so the opening plays once. */
export const OPENING_KEY = "lyte:ouverture";

/** The whole opening: the table line draws, the photo opens from it, the headline rises. */
export const OPENING_MS = 1200;

/**
 * An inline script for the page head: on the home page, marks `<html data-opening>` when the
 * opening should play, which starts it in CSS at the first paint, without waiting for the page's
 * scripts. It plays once per visit, never with reduced motion, and never on other pages. The mark is removed once the opening is over, so a
 * return to the home page later in the visit does not play it again.
 */
export function openingScript(): string {
  return [
    "(function(){try{",
    "if(!/^\\/(fr|en)\\/?$/.test(window.location.pathname))return;",
    "var s=window.sessionStorage,h=document.documentElement;",
    `if(s.getItem("${OPENING_KEY}")||!window.matchMedia("(prefers-reduced-motion: no-preference)").matches)return;`,
    `s.setItem("${OPENING_KEY}","1");`,
    'h.dataset.opening="";',
    `setTimeout(function(){delete h.dataset.opening},${OPENING_MS + 400});`,
    "}catch(e){}})();",
  ].join("");
}
