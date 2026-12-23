"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/content/i18n/fr";
import { INSTALL_READY, type InstallPrompt } from "@/lib/install-prompt";

/** Set when the visitor says "Plus tard", so the offer does not come back. */
const DISMISSED_KEY = "lyte:installation-plus-tard";

function installed(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/**
 * Offers to install the app, shown only after a first order, never on arrival. Android and
 * laptops get the browser's own prompt, kept by the page head script since the page loaded;
 * iPhone gets the Share, then "Sur l’écran d’accueil" steps.
 */
export function InstallOffer({ text }: { text: Dictionary["app"] }) {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [iphone, setIphone] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    if (installed() || localStorage.getItem(DISMISSED_KEY)) return;
    setHidden(false);
    setIphone(/iphone|ipad|ipod/i.test(navigator.userAgent));
    // The browser offered installation once, as the page loaded, long before this appeared
    const take = () => setPrompt(window.lyteInstallPrompt ?? null);
    const done = () => setHidden(true);
    take();
    window.addEventListener(INSTALL_READY, take);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener(INSTALL_READY, take);
      window.removeEventListener("appinstalled", done);
    };
  }, []);

  if (hidden || (!prompt && !iphone)) return null;

  const later = () => {
    localStorage.setItem(DISMISSED_KEY, "1");
    setHidden(true);
  };

  const install = async () => {
    if (!prompt) return;
    // The browser's offer can be used once only
    window.lyteInstallPrompt = null;
    await prompt.prompt();
    const choice = await prompt.userChoice;
    if (choice.outcome === "accepted") setHidden(true);
    setPrompt(null);
  };

  return (
    <aside className="flex flex-col gap-3 rounded-3xl bg-bleu p-5 text-white">
      <h2 className="text-white text-xl">{text.installTitle}</h2>
      <p>{text.installIntro}</p>
      {iphone && !prompt && <p className="font-semibold">{text.iosSteps}</p>}
      <div className="flex flex-wrap gap-2">
        {prompt && (
          <button
            type="button"
            onClick={install}
            className="min-h-12 rounded-full bg-ananas px-6 font-semibold text-bois"
          >
            {text.install}
          </button>
        )}
        <button
          type="button"
          onClick={later}
          className="min-h-12 rounded-full border-2 border-white px-6 font-semibold"
        >
          {text.later}
        </button>
      </div>
    </aside>
  );
}
