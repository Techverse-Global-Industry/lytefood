"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { getMedia } from "@/lib/media";
import { readDeviceSignals, startLevel } from "@/lib/quality";
import { FallbackBoundary } from "./fallback-boundary";
import { StillFallback } from "./still-fallback";

const TableStage = dynamic(() => import("./table-stage"), { ssr: false });

/** Set once the opening has played, so it plays once per visit. */
const PLAYED_KEY = "lyte:ouverture-vue";

const SKIP_EVENTS = ["wheel", "touchmove", "pointerdown", "keydown", "scroll"] as const;

type Props = {
  locale: Locale;
  stillKey: string;
  modelKey: string;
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
 * Shows the still photo straight away, then loads the 3D table once the page is readable,
 * unless the device asks for stills. Any failure keeps the photo.
 */
export function StageLoader({ locale, stillKey, modelKey }: Props) {
  const [phase, setPhase] = useState<Phase>("still");
  const [coarsePointer, setCoarsePointer] = useState(false);
  const [play, setPlay] = useState(true);
  const skip = useRef(false);
  const container = useRef<HTMLDivElement>(null);
  const modelUrl = getMedia(modelKey).file;

  useEffect(() => {
    const signals = readDeviceSignals();
    if (startLevel(signals) === "still") return;
    setCoarsePointer(signals.coarsePointer);
    setPlay(sessionStorage.getItem(PLAYED_KEY) === null);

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
      if (entry && !entry.isIntersecting) skipOpening();
    });
    if (container.current) observer.observe(container.current);

    return () => {
      cancelIdle();
      window.removeEventListener("load", begin);
      for (const type of SKIP_EVENTS) window.removeEventListener(type, skipOpening);
      observer.disconnect();
    };
  }, []);

  const onReady = useCallback(() => setPhase("ready"), []);
  const onOpeningDone = useCallback(() => sessionStorage.setItem(PLAYED_KEY, "1"), []);
  const onFail = useCallback(() => setPhase("still"), []);

  return (
    <div
      ref={container}
      className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-fond md:aspect-[16/10]"
    >
      <StillFallback mediaKey={stillKey} locale={locale} />
      {phase !== "still" && (
        <FallbackBoundary fallback={null} onError={onFail}>
          <div
            aria-hidden="true"
            className={`absolute inset-0 transition-opacity duration-300 ${
              phase === "ready" ? "opacity-100" : "opacity-0"
            }`}
          >
            <TableStage
              modelUrl={modelUrl}
              coarsePointer={coarsePointer}
              play={play}
              skip={skip}
              onReady={onReady}
              onOpeningDone={onOpeningDone}
            />
          </div>
        </FallbackBoundary>
      )}
    </div>
  );
}
