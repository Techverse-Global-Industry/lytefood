import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MenuBrowser } from "@/components/shop/menu-browser";
import { getDictionary, isLocale } from "@/lib/i18n";
import { listBranches, listDishes } from "@/lib/menu";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/menu">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang)
    ? { title: getDictionary(lang).menu.title, alternates: alternates(lang, "menu/") }
    : {};
}

export default async function MenuPage({ params }: PageProps<"/[lang]/menu">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-6">
      <h1 className="mb-4 text-4xl">{t.menu.title}</h1>
      <MenuBrowser
        dishes={listDishes()}
        branches={listBranches()}
        locale={lang}
        text={{
          menu: t.menu,
          moments: t.moments,
          categories: t.categories,
          branch: t.branch,
          days: t.days,
          cart: t.cart,
        }}
      />
    </main>
  );
}
