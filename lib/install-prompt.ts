/** The browser's offer to install the app, kept until the site's own offer needs it. */
export type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

declare global {
  interface Window {
    lyteInstallPrompt?: InstallPrompt | null;
  }
}

/** Sent on the window when the browser's offer has been kept. */
export const INSTALL_READY = "lyte:install-ready";

/**
 * An inline script for the page head. Chrome offers to install the app once, early, while the
 * page loads; the site's own offer only appears after a first order. This keeps the browser's
 * offer from the start, so the button can show later, and holds back the browser's banner on
 * arrival.
 */
export function installScript(): string {
  return [
    "(function(){",
    'window.addEventListener("beforeinstallprompt",function(e){',
    "e.preventDefault();",
    "window.lyteInstallPrompt=e;",
    `window.dispatchEvent(new Event("${INSTALL_READY}"));`,
    "});",
    'window.addEventListener("appinstalled",function(){window.lyteInstallPrompt=null;});',
    "})();",
  ].join("");
}
