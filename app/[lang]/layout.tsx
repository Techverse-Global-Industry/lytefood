import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OfflineBanner } from "@/components/app/offline-banner";
import { CartRestorer } from "@/components/shop/cart-restorer";
import { BottomNav } from "@/components/ui/bottom-nav";
import { Footer } from "@/components/ui/footer";
import { Header } from "@/components/ui/header";
import { isDemo } from "@/lib/demo";
import { fontVariables } from "@/lib/fonts";
import { getDictionary, isLocale, locales } from "@/lib/i18n";
import "../globals.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    title: { default: t.meta.title, template: isDemo ? t.meta.demoTitle : "%s · LYTE FOOD" },
    description: t.meta.description,
    robots: isDemo ? { index: false, follow: false } : undefined,
  };
}

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <html lang={lang} className={fontVariables}>
      <body className="flex min-h-dvh flex-col pb-16 antialiased md:pb-0">
        <OfflineBanner locale={lang} template={getDictionary(lang).offline.banner} />
        <Header locale={lang} />
        <div className="flex-1">{children}</div>
        <Footer locale={lang} />
        <BottomNav locale={lang} text={getDictionary(lang).nav} />
        <CartRestorer />
      </body>
    </html>
  );
}
