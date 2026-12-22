"use client";

import { useSerwist } from "@serwist/turbopack/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type Props = { text: { update: string; updateNow: string } };

/**
 * A small bar when a new version is waiting. It only reloads when tapped, and stays away from
 * checkout, so an order in progress is never lost.
 */
export function UpdateBar({ text }: Props) {
  const { serwist } = useSerwist();
  const pathname = usePathname();
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    if (!serwist) return;
    const onWaiting = () => setWaiting(true);
    serwist.addEventListener("waiting", onWaiting);
    return () => serwist.removeEventListener("waiting", onWaiting);
  }, [serwist]);

  if (!waiting || pathname.includes("/commande/")) return null;

  const update = () => {
    serwist?.addEventListener("controlling", () => window.location.reload());
    serwist?.messageSkipWaiting();
  };

  return (
    <div
      role="status"
      className="fixed inset-x-2 top-2 z-50 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-full bg-bois px-4 py-2 text-sm text-white shadow-lg"
    >
      <span>{text.update}</span>
      <button
        type="button"
        onClick={update}
        className="min-h-11 rounded-full bg-ananas px-4 font-semibold text-bois"
      >
        {text.updateNow}
      </button>
    </div>
  );
}
