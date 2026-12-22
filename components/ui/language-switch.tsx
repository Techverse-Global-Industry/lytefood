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

export function LanguageSwitch({ current, target, label }: Props) {
  const pathname = usePathname();

  return (
    <p className="flex items-center gap-1 font-semibold text-sm">
      <span className="px-1 text-bleu">{current.toUpperCase()}</span>
      <span aria-hidden="true">/</span>
      <Link
        href={switchLocalePath(pathname, target)}
        hrefLang={target}
        lang={target}
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full underline underline-offset-4 hover:text-bleu"
      >
        {target.toUpperCase()}
        <span className="sr-only"> {label}</span>
      </Link>
    </p>
  );
}
