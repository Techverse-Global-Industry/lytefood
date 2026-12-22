import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MyOrders } from "@/components/shop/my-orders";
import { getDictionary, isLocale } from "@/lib/i18n";
import { listBranches } from "@/lib/menu";
import { alternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/mes-commandes">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang)
    ? { title: getDictionary(lang).orders.title, alternates: alternates(lang, "mes-commandes/") }
    : {};
}

export default async function MyOrdersPage({ params }: PageProps<"/[lang]/mes-commandes">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-6">
      <h1 className="mb-4 text-4xl">{t.orders.title}</h1>
      <MyOrders
        branches={listBranches()}
        locale={lang}
        text={{ orders: t.orders, days: t.days, whatsapp: t.whatsapp, app: t.app }}
      />
    </main>
  );
}
