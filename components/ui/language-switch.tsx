"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type Locale, switchLocalePath } from "@/lib/i18n";

type Props = {
  current: Locale;
  target: Locale;
  /** Written in the target language, such as "Read this page in English" */
  label: string;
};

/** "FR · EN": the language you read is plain text, the other one is a link. */
export function LanguageSwitch({ current, target, label }: Props) {
  const pathname = usePathname();

  return (
    <p className="flex items-center gap-1.5 font-medium text-small">
      {/* On the narrowest phones only the other language shows */}
      <span className="hidden min-[360px]:inline">{current.toUpperCase()}</span>
      <span aria-hidden="true" className="hidden opacity-40 min-[360px]:inline">
        ·
      </span>
      <Link
        href={switchLocalePath(pathname, target)}
        hrefLang={target}
        lang={target}
        className="inline-flex min-h-11 min-w-8 items-center justify-center"
      >
        <span className="link-line link-nav">{target.toUpperCase()}</span>
        <span className="sr-only"> {label}</span>
      </Link>
    </p>
  );
}
