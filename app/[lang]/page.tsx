import Link from "next/link";
import { notFound } from "next/navigation";
import { StageLoader } from "@/components/three/stage-loader";
import { getDictionary, isLocale } from "@/lib/i18n";
import { featuredDish, lowestPrice } from "@/lib/menu";
import { formatPrice } from "@/lib/money";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const scene = t.home.scenes.midi;
  const dish = featuredDish("midi");
  if (!dish?.model) throw new Error("The midi scene needs a featured dish with a model");

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-10">
      <section className="grid gap-5 pt-2 md:grid-cols-3 md:items-center md:gap-8 md:pt-8">
        <div>
          <h1 className="text-4xl leading-tight md:text-5xl">
            {scene.title}
            <br />
            <span className="text-bois">{scene.line}</span>
          </h1>
          <Link
            href={`/${lang}/menu/`}
            className="mt-5 inline-flex min-h-12 items-center rounded-full bg-braise px-6 font-semibold text-white"
          >
            {t.home.menuButton}
          </Link>
        </div>
        <figure className="md:col-span-2">
          <StageLoader locale={lang} stillKey="scene.midi" modelKey={dish.model} />
          <figcaption className="mt-2 text-sm">
            {dish.name[lang]} · {formatPrice(lowestPrice(dish), lang)}
          </figcaption>
        </figure>
      </section>
    </main>
  );
}
