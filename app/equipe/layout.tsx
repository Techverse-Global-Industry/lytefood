import type { Metadata } from "next";
import Link from "next/link";
import { AppWorker } from "@/components/app/app-worker";
import { Footer } from "@/components/ui/footer";
import { fontVariables } from "@/lib/fonts";
import { getDictionary } from "@/lib/i18n";
import "../globals.css";

const t = getDictionary("fr");

export const metadata: Metadata = {
  title: `${t.board.title} · LYTE FOOD`,
  robots: { index: false, follow: false },
};

/** Staff pages, in French, always hidden from search engines. */
export default function StaffLayout({ children }: LayoutProps<"/equipe">) {
  return (
    <html lang="fr" className={fontVariables}>
      <body className="flex min-h-dvh flex-col antialiased">
        <AppWorker text={t.app}>
          <header className="mx-auto w-full max-w-6xl px-4 py-2">
            <Link
              href="/equipe/"
              className="inline-flex min-h-11 items-center font-bold font-display text-bleu text-xl"
            >
              LYTE FOOD
            </Link>
          </header>
          <div className="flex-1">{children}</div>
          <Footer locale="fr" />
        </AppWorker>
      </body>
    </html>
  );
}
