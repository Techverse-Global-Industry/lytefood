import { isDemo } from "@/lib/demo";
import { getDictionary, type Locale } from "@/lib/i18n";

export function Footer({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);

  return (
    <footer className="mx-auto w-full max-w-6xl px-4 py-6 text-sm">
      {isDemo && <p>{t.footer.demo}</p>}
    </footer>
  );
}
