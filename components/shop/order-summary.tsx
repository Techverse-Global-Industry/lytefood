import type { Dictionary } from "@/content/i18n/fr";
import { blockedLines, type PricedLine } from "@/lib/cart-lines";
import { format, type Locale } from "@/lib/i18n";
import { formatPrice } from "@/lib/money";
import { QuantityStepper } from "./quantity-stepper";

type Props = {
  priced: PricedLine[];
  branchName: string;
  locale: Locale;
  onQuantity: (key: string, quantity: number) => void;
  text: Pick<Dictionary, "checkout" | "dish" | "menu">;
};

/** The cart's lines, each with its quantity and price, and the ones this branch cannot serve. */
export function OrderSummary({ priced, branchName, locale, onQuantity, text }: Props) {
  const blocked = blockedLines(priced);
  const nameOf = (line: PricedLine) => line.dish?.name[locale] ?? line.line.dish;

  return (
    <div className="flex flex-col gap-3">
      <ul className="divide-y divide-bois/10">
        {priced.map((line) => (
          <li key={line.key} className="flex flex-wrap items-start justify-between gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{nameOf(line)}</p>
              {line.choiceLabels.length > 0 && (
                <p className="text-sm">
                  {line.choiceLabels.map((label) => label[locale]).join(", ")}
                </p>
              )}
              {line.status !== "ok" && (
                <p className="font-semibold text-braise text-sm">
                  {line.status === "sold-out"
                    ? text.menu.soldOut
                    : format(text.dish.notServed, { branch: branchName })}
                </p>
              )}
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className="font-semibold">
                {line.status === "ok" && line.unitPrice !== null
                  ? formatPrice(line.unitPrice * line.line.quantity, locale)
                  : "—"}
              </span>
              <div className="flex items-center gap-2">
                <QuantityStepper
                  value={line.line.quantity}
                  onChange={(quantity) => onQuantity(line.key, quantity)}
                  label={text.dish.quantity}
                  less={text.dish.less}
                  more={text.dish.more}
                />
                <button
                  type="button"
                  aria-label={`${text.checkout.remove} ${nameOf(line)}`}
                  onClick={() => onQuantity(line.key, 0)}
                  className="min-h-11 px-2 text-sm underline underline-offset-4"
                >
                  {text.checkout.remove}
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {blocked.length > 0 && (
        <p role="alert" className="rounded-2xl bg-braise px-4 py-3 font-semibold text-white">
          {format(text.checkout.blocked, {
            branch: branchName,
            dishes: blocked.map(nameOf).join(", "),
          })}
        </p>
      )}
    </div>
  );
}
