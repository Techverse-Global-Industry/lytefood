"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";

/** Scrolled this far, the header leaves the hero and turns white. */
const SOLID_AFTER = 8;

function isHome(pathname: string): boolean {
  return /^\/(fr|en)\/?$/.test(pathname);
}

/**
 * The header's frame. On the home page it lies transparent over the night-blue hero, then turns
 * white with a thin line once the page scrolls. Elsewhere it is white and sticks to the top.
 * Without JavaScript the home header simply scrolls away with the hero, so it never sits
 * transparent over white content.
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const home = isHome(usePathname());
  const [following, setFollowing] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setFollowing(true);
    const update = () => setScrolled(window.scrollY > SOLID_AFTER);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const over = home && !scrolled;
  const position = home ? (following ? "fixed" : "absolute") : "sticky";

  return (
    <header
      data-over={over}
      data-tone={over ? "nuit" : undefined}
      className={`group/header ${position} inset-x-0 top-0 z-40 border-b transition-[background-color,border-color,color] duration-300 ease-table ${
        over ? "border-transparent bg-transparent text-nappe" : "border-ligne bg-nappe text-bois"
      }`}
    >
      {children}
    </header>
  );
}
