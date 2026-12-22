"use client";

import { SerwistProvider } from "@serwist/turbopack/react";
import type { ReactNode } from "react";
import { UpdateBar } from "./update-bar";

type Props = {
  children: ReactNode;
  text: { update: string; updateNow: string };
};

/**
 * Registers the offline worker. It never reloads the page by itself when the connection comes
 * back, and stays off while developing so pages are never served from an old cache.
 */
export function AppWorker({ children, text }: Props) {
  return (
    <SerwistProvider
      swUrl="/serwist/sw.js"
      reloadOnOnline={false}
      disable={process.env.NODE_ENV === "development"}
    >
      {children}
      <UpdateBar text={text} />
    </SerwistProvider>
  );
}
