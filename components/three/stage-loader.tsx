"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { readDeviceSignals, startLevel } from "@/lib/quality";
import type { Moment } from "@/lib/types";
import type { Ingredient } from "./day/dish-slot";
import { FallbackBoundary } from "./fallback-boundary";
import { StillFallback } from "./still-fallback";

const TableStage = dynamic(() => import("./table-stage"), { ssr: false });

/** Set once the opening has played, so it plays once per visit. */
const PLAYED_KEY = "lyte:ouverture-vue";

const SKIP_EVENTS = ["wheel", "touchmove", "pointerdown", "keydown", "scroll"] as const;

type Props = {
  locale: Locale;
  moment: Moment;
  onIngredient?: (ingredient: Ingredient | null) => void;
  /** The opening plays on the home page only */
  opening?: boolean;
  /** Photo shown first and kept for the Still level; the scene's own still by default */
  stillKey?: string;
};

type Phase = "still" | "loading" | "ready";

function whenIdle(callback: () => void): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(callback, { timeout: 2000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(callback, 300);
  return () => window.clearTimeout(id);
}

/**
 * Shows the scene's still photo straight away, then loads the 3D table once the page is
 * readable, unless the device asks for stills. Any failure keeps the photo.
 */
export function StageLoader({
  locale,
  moment,
  onIngredient = () => {},
  opening = true,
  stillKey,
}: Props) {
  const [phase, setPhase] = useState<Phase>("still");
  const [coarsePointer, setCoarsePointer] = useState(false);
  const [play, setPlay] = useState(true);
  const skip = useRef(false);
  const visible = useRef(true);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const signals = readDeviceSignals();
    if (startLevel(signals) === "still") return;
    setCoarsePointer(signals.coarsePointer);
    setPlay(opening && sessionStorage.getItem(PLAYED_KEY) === null);

    let cancelIdle = () => {};
    const begin = () => {
      cancelIdle = whenIdle(() => setPhase("loading"));
    };
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });

    const skipOpening = () => {
      skip.current = true;
    };
    for (const type of SKIP_EVENTS) {
      window.addEventListener(type, skipOpening, { passive: true, once: true });
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible.current = entry?.isIntersecting ?? true;
      if (!visible.current) skipOpening();
    });
    if (container.current) observer.observe(container.current);

    return () => {
      cancelIdle();
      window.removeEventListener("load", begin);
      for (const type of SKIP_EVENTS) window.removeEventListener(type, skipOpening);
      observer.disconnect();
    };
  }, [opening]);

  const onReady = useCallback(() => setPhase("ready"), []);
  const onOpeningDone = useCallback(() => sessionStorage.setItem(PLAYED_KEY, "1"), []);
  const onFail = useCallback(() => setPhase("still"), []);

  return (
    <div ref={container} className="relative h-full w-full overflow-hidden rounded-3xl bg-fond">
      <StillFallback mediaKey={stillKey ?? `scene.${moment}`} locale={locale} />
      {phase !== "still" && (
        <FallbackBoundary fallback={null} onError={onFail}>
          <div
            aria-hidden="true"
            className={`absolute inset-0 transition-opacity duration-300 ${
              phase === "ready" ? "opacity-100" : "opacity-0"
            }`}
          >
            <TableStage
              moment={moment}
              coarsePointer={coarsePointer}
              play={play}
              skip={skip}
              visible={visible}
              onReady={onReady}
              onOpeningDone={onOpeningDone}
              onIngredient={onIngredient}
            />
          </div>
        </FallbackBoundary>
      )}
    </div>
  );
}
