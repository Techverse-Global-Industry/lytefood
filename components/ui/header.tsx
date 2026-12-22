import Link from "next/link";
import { getDictionary, type Locale, otherLocale } from "@/lib/i18n";
import { HeaderNav } from "./header-nav";
import { LanguageSwitch } from "./language-switch";

export function Header({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const target = otherLocale(locale);

  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-2">
      <Link
        href={`/${locale}/`}
        aria-label={t.header.homeLink}
        className="inline-flex min-h-11 items-center font-bold font-display text-bleu text-xl tracking-tight"
      >
        LYTE FOOD
      </Link>
      <div className="flex items-center gap-1">
        <HeaderNav locale={locale} text={t.nav} />
        <LanguageSwitch
          current={locale}
          target={target}
          label={getDictionary(target).language.switchLabel}
        />
      </div>
    </header>
  );
}
