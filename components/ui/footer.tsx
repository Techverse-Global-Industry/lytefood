import Link from "next/link";
import { isDemo } from "@/lib/demo";
import { getDictionary, type Locale } from "@/lib/i18n";

export function Footer({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);

  return (
    <footer className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-sm">
      <nav aria-label={t.footer.legal}>
        <ul className="flex flex-wrap gap-x-4">
          <li>
            <Link
              href={`/${locale}/confidentialite/`}
              className="inline-flex min-h-11 items-center underline underline-offset-4"
            >
              {t.footer.privacy}
            </Link>
          </li>
          <li>
            <Link
              href={`/${locale}/mentions-legales/`}
              className="inline-flex min-h-11 items-center underline underline-offset-4"
            >
              {t.footer.legal}
            </Link>
          </li>
        </ul>
      </nav>
      {isDemo && <p>{t.footer.demo}</p>}
    </footer>
  );
}
