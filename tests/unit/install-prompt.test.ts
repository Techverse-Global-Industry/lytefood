import { describe, expect, it } from "vitest";
import { INSTALL_READY, installScript } from "@/lib/install-prompt";

describe("the install prompt script", () => {
  it("keeps the browser's offer and says so, whenever it comes", () => {
    const listeners: Record<string, (event: Event) => void> = {};
    const sent: string[] = [];
    const window: Record<string, unknown> = {
      addEventListener: (type: string, listener: (event: Event) => void) => {
        listeners[type] = listener;
      },
      dispatchEvent: (event: Event) => sent.push(event.type),
    };
    new Function("window", installScript())(window);

    let held = false;
    const offer = { preventDefault: () => (held = true) } as unknown as Event;
    listeners.beforeinstallprompt?.(offer);
    expect(held).toBe(true);
    expect(window.lyteInstallPrompt).toBe(offer);
    expect(sent).toEqual([INSTALL_READY]);

    listeners.appinstalled?.(new Event("appinstalled"));
    expect(window.lyteInstallPrompt).toBeNull();
  });
});
