"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getDictionary } from "@/lib/i18n";

/** A page that does not exist, in the language its address asks for, with a way back. */
export function NotFoundView() {
  const pathname = usePathname() ?? "/";
  const locale = pathname.startsWith("/en") ? "en" : "fr";
  const t = getDictionary(locale).notFound;

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-10">
      <h1 className="text-4xl">{t.title}</h1>
      <p className="mt-3 text-lg">{t.body}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href={`/${locale}/menu/`}
          className="inline-flex min-h-12 items-center rounded-full bg-braise px-6 font-semibold text-white"
        >
          {t.menu}
        </Link>
        <Link
          href={`/${locale}/`}
          className="inline-flex min-h-12 items-center rounded-full border-2 border-bleu px-6 font-semibold text-bleu"
        >
          {t.home}
        </Link>
      </div>
    </main>
  );
}
