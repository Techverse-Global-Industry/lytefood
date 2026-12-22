/// <reference lib="webworker" />
import { defaultCache } from "@serwist/turbopack/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { CacheFirst, ExpirationPlugin, Serwist } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  // An update waits until the customer accepts it, so nothing reloads during checkout.
  skipWaiting: false,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    {
      // 3D files are saved after first use, never downloaded at install.
      matcher: /\.(?:glb|hdr|ktx2)$/i,
      handler: new CacheFirst({
        cacheName: "lyte-3d",
        plugins: [new ExpirationPlugin({ maxEntries: 12, maxAgeSeconds: 30 * 24 * 60 * 60 })],
      }),
    },
    ...defaultCache,
  ],
  fallbacks: {
    entries: [
      {
        url: "/en/hors-ligne/",
        matcher: ({ request }) =>
          request.destination === "document" && new URL(request.url).pathname.startsWith("/en/"),
      },
      { url: "/fr/hors-ligne/", matcher: ({ request }) => request.destination === "document" },
    ],
  },
});

// The installed app starts at "/": send it to the phone's language, even offline.
serwist.registerCapture(
  ({ request, url }) => request.mode === "navigate" && url.pathname === "/",
  async () => {
    const english = self.navigator.languages.some((language) => language.startsWith("en"));
    const french = self.navigator.languages.findIndex((language) => language.startsWith("fr"));
    const englishFirst =
      english &&
      (french === -1 ||
        self.navigator.languages.findIndex((language) => language.startsWith("en")) < french);
    return Response.redirect(englishFirst ? "/en/" : "/fr/", 302);
  },
);

serwist.addEventListeners();
