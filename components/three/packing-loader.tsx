"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { readDeviceSignals, startLevel } from "@/lib/quality";
import { FallbackBoundary } from "./fallback-boundary";

const PackingStage = dynamic(() => import("./packing-stage"), { ssr: false });

/**
 * Packs the order into a LYTE box once it is ready to send, just above the WhatsApp link.
 * Devices that ask for stills, or cannot draw 3D, simply skip it: the link works the same.
 */
export function PackingLoader({ ready }: { ready: boolean }) {
  const [capable, setCapable] = useState(false);
  const [started, setStarted] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    setCapable(startLevel(readDeviceSignals()) === "full");
  }, []);

  useEffect(() => {
    if (ready) setStarted(true);
  }, [ready]);

  if (!capable || !started) return null;

  return (
    <div
      aria-hidden="true"
      className={`h-36 overflow-hidden rounded-2xl transition-opacity duration-300 ${
        shown ? "opacity-100" : "opacity-0"
      }`}
    >
      <FallbackBoundary fallback={null}>
        <PackingStage onReady={() => setShown(true)} />
      </FallbackBoundary>
    </div>
  );
}
