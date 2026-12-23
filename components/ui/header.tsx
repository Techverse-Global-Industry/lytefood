import Link from "next/link";
import { OfflineBanner } from "@/components/app/offline-banner";
import { getDictionary, type Locale, otherLocale } from "@/lib/i18n";
import { HeaderNav } from "./header-nav";
import { HeaderShell } from "./header-shell";
import { LogoMark } from "./logo-mark";

export function Header({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const target = otherLocale(locale);

  return (
    <HeaderShell>
      <OfflineBanner locale={locale} template={t.offline.banner} />
      <div className="page flex h-(--header-height) items-center gap-8 lg:gap-12">
        <Link
          href={`/${locale}/`}
          aria-label={t.header.homeLink}
          className="-mx-1 flex min-h-11 shrink-0 items-center gap-2.5 px-1"
        >
          <LogoMark className="h-7 w-auto group-data-[over=true]/header:hidden" />
          <LogoMark
            tone="on-blue"
            className="hidden h-7 w-auto group-data-[over=true]/header:block"
          />
          <span className="font-display text-[1.375rem] leading-none">LYTE FOOD</span>
        </Link>
        <HeaderNav
          locale={locale}
          text={t.nav}
          cartCount={t.cart}
          language={{
            target,
            label: getDictionary(target).language.switchLabel,
          }}
        />
      </div>
    </HeaderShell>
  );
}
