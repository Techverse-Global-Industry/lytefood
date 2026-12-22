import Link from "next/link";
import { Board } from "@/components/board/board";
import { getDictionary } from "@/lib/i18n";
import { listBranches } from "@/lib/menu";

export default function BoardPage() {
  const t = getDictionary("fr");

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-10">
      <h1 className="text-4xl">{t.board.title}</h1>
      <p className="mt-2">{t.board.intro}</p>
      <Link
        href="/equipe/essai/"
        className="mt-3 inline-flex min-h-11 items-center font-semibold text-bleu underline underline-offset-4"
      >
        {t.board.trialLink}
      </Link>
      <Board branches={listBranches()} text={{ ...t.board, days: t.days }} />
    </main>
  );
}
