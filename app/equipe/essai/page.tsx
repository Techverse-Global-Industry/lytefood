import Link from "next/link";
import { TrialOrder } from "@/components/board/trial-order";
import { getDictionary } from "@/lib/i18n";
import { listBranches } from "@/lib/menu";

export default function TrialOrderPage() {
  const t = getDictionary("fr");

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-10">
      <Link
        href="/equipe/"
        className="inline-flex min-h-11 items-center font-semibold text-bleu underline underline-offset-4"
      >
        {t.trial.back}
      </Link>
      <h1 className="text-4xl">{t.trial.title}</h1>
      <p className="mt-2">{t.trial.intro}</p>
      <TrialOrder branches={listBranches()} text={t.trial} whatsappText={t.whatsapp} />
    </main>
  );
}
