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
      <div className="page flex h-(--header-height) items-center gap-4 md:gap-8 lg:gap-12">
        <Link
          href={`/${locale}/`}
          aria-label={t.header.homeLink}
          className="-mx-1 flex min-h-11 shrink-0 items-center gap-2 px-1 min-[380px]:gap-2.5"
        >
          <LogoMark className="h-6 w-auto group-data-[over=true]/header:hidden min-[380px]:h-7" />
          <LogoMark
            tone="on-blue"
            className="hidden h-6 w-auto group-data-[over=true]/header:block min-[380px]:h-7"
          />
          <span className="font-display text-[1.25rem] leading-none min-[380px]:text-[1.375rem]">
            LYTE FOOD
          </span>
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
