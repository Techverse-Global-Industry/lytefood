import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Checkout } from "@/components/shop/checkout";
import { getDictionary, isLocale } from "@/lib/i18n";
import { listBranches } from "@/lib/menu";
import { alternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/commande">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang)
    ? { title: getDictionary(lang).checkout.title, alternates: alternates(lang, "commande/") }
    : {};
}

export default async function CheckoutPage({ params }: PageProps<"/[lang]/commande">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-6">
      <h1 className="mb-4 text-4xl">{t.checkout.title}</h1>
      <Checkout
        branches={listBranches()}
        locale={lang}
        text={{
          checkout: t.checkout,
          dish: t.dish,
          menu: t.menu,
          branch: t.branch,
          days: t.days,
          whatsapp: t.whatsapp,
          offline: t.offline,
          app: t.app,
          demo: t.footer.demo,
        }}
      />
    </main>
  );
}
