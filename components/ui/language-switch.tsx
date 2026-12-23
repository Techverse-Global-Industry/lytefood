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

/** "FR · EN": the language you read is plain, the other one is the link. */
export function LanguageSwitch({ current, target, label }: Props) {
  const pathname = usePathname();

  return (
    <p className="flex items-center gap-1.5 font-medium text-small">
      <span className="opacity-70">{current.toUpperCase()}</span>
      <span aria-hidden="true" className="opacity-40">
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
