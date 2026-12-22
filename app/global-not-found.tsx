import type { Metadata } from "next";
import { NotFoundView } from "@/components/ui/not-found-view";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Page introuvable · LYTE FOOD",
  robots: { index: false, follow: false },
};

/** For addresses outside both languages and the staff pages. */
export default function GlobalNotFound() {
  return (
    <html lang="fr" className={fontVariables}>
      <body className="antialiased">
        <NotFoundView />
      </body>
    </html>
  );
}
