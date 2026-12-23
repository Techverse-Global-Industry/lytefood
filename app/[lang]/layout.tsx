import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { AppWorker } from "@/components/app/app-worker";
import { CartRestorer } from "@/components/shop/cart-restorer";
import { BottomNav } from "@/components/ui/bottom-nav";
import { Footer } from "@/components/ui/footer";
import { Header } from "@/components/ui/header";
import { isDemo } from "@/lib/demo";
import { fontVariables } from "@/lib/fonts";
import { openingScript } from "@/lib/hero-opening";
import { heroPreloadScript, heroPreloads } from "@/lib/hero-preload";
import { getDictionary, isLocale, locales } from "@/lib/i18n";
import { installScript } from "@/lib/install-prompt";
import { momentScript } from "@/lib/moment";
import { siteUrl } from "@/lib/site";
import "../globals.css";

export const dynamicParams = false;

export const viewport: Viewport = { themeColor: "#16285e" };

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: t.meta.title, template: isDemo ? t.meta.demoTitle : "%s · LYTE FOOD" },
    description: t.meta.description,
    robots: isDemo ? { index: false, follow: false } : undefined,
    appleWebApp: { capable: true, title: isDemo ? "LYTE démo" : "LYTE FOOD" },
  };
}

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    // The head script writes data-moment and data-opening on <html> before React starts
    <html lang={lang} className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Before the first paint: the browser's install offer, kept for later; the moment in Cotonou
        for the hero photo; and the opening */}
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed script built from our own constants
          dangerouslySetInnerHTML={{
            __html:
              installScript() +
              momentScript() +
              openingScript() +
              heroPreloadScript(heroPreloads()),
          }}
        />
      </head>
      <body className="flex min-h-dvh flex-col antialiased">
        <AppWorker text={getDictionary(lang).app}>
          <Header locale={lang} />
          <div className="flex-1">{children}</div>
          <Footer locale={lang} />
          <BottomNav locale={lang} text={getDictionary(lang).nav} />
          <CartRestorer />
        </AppWorker>
      </body>
    </html>
  );
}
