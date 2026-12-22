import { getDish } from "./menu";
import type { Dish, OrderLine, Text } from "./types";

/** One cart line: a dish, the chosen entry in each of its option lists, and how many. */
export type CartLine = { dish: string; choices: number[]; quantity: number };

export const MAX_QUANTITY = 20;

export type LineStatus = "ok" | "not-served" | "sold-out" | "unknown";

export type PricedLine = {
  key: string;
  line: CartLine;
  dish: Dish | undefined;
  choiceLabels: Text[];
  /** Price of one, options included, at this branch; null when it cannot be ordered there */
  unitPrice: number | null;
  status: LineStatus;
};

export function lineKey(line: Pick<CartLine, "dish" | "choices">): string {
  return `${line.dish}:${line.choices.join(".")}`;
}

export function defaultChoices(dish: Dish): number[] {
  return (dish.options ?? []).map(() => 0);
}

/** The choice positions matching option names saved in an order, or -1 where none matches. */
export function choicesFromLabels(dish: Dish, labels: string[]): number[] {
  return (dish.options ?? []).map((option) =>
    option.choices.findIndex((choice) => labels.includes(choice.label.fr)),
  );
}

/** The chosen entries, falling back to the first wherever a choice no longer exists. */
function validChoices(dish: Dish, choices: number[]): number[] {
  return (dish.options ?? []).map((option, index) => {
    const choice = choices[index] ?? 0;
    return choice >= 0 && choice < option.choices.length ? choice : 0;
  });
}

function clamp(quantity: number): number {
  return Math.min(MAX_QUANTITY, Math.max(1, Math.round(quantity)));
}

/** Prices a line from today's menu at one branch. */
export function priceLine(line: CartLine, branchSlug: string): PricedLine {
  const key = lineKey(line);
  const dish = getDish(line.dish);
  if (!dish) return { key, line, dish, choiceLabels: [], unitPrice: null, status: "unknown" };

  const choices = validChoices(dish, line.choices);
  const picked = (dish.options ?? []).flatMap((option, index) => {
    const choice = option.choices[choices[index] ?? 0];
    return choice ? [choice] : [];
  });
  const choiceLabels = picked.map((choice) => choice.label);
  const entry = dish.branches[branchSlug];
  if (!entry) return { key, line, dish, choiceLabels, unitPrice: null, status: "not-served" };

  const unitPrice = entry.price + picked.reduce((sum, choice) => sum + choice.extra, 0);
  return {
    key,
    line: { ...line, choices },
    dish,
    choiceLabels,
    unitPrice,
    status: entry.available ? "ok" : "sold-out",
  };
}

export function priceCart(lines: CartLine[], branchSlug: string): PricedLine[] {
  return lines.map((line) => priceLine(line, branchSlug));
}

/** Adds a line, or more of the same dish with the same choices. */
export function addLine(lines: CartLine[], line: CartLine): CartLine[] {
  const key = lineKey(line);
  const existing = lines.find((candidate) => lineKey(candidate) === key);
  if (!existing) return [...lines, { ...line, quantity: clamp(line.quantity) }];
  return lines.map((candidate) =>
    candidate === existing
      ? { ...candidate, quantity: clamp(candidate.quantity + line.quantity) }
      : candidate,
  );
}

/** Sets how many; zero or less takes the line out. */
export function setLineQuantity(lines: CartLine[], key: string, quantity: number): CartLine[] {
  if (quantity <= 0) return lines.filter((line) => lineKey(line) !== key);
  return lines.map((line) =>
    lineKey(line) === key ? { ...line, quantity: clamp(quantity) } : line,
  );
}

export function itemCount(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

/** Total of the lines that can be ordered; the others are shown apart and never counted. */
export function cartTotal(priced: PricedLine[]): number {
  return priced.reduce(
    (sum, line) =>
      line.status === "ok" && line.unitPrice !== null
        ? sum + line.unitPrice * line.line.quantity
        : sum,
    0,
  );
}

export function blockedLines(priced: PricedLine[]): PricedLine[] {
  return priced.filter((line) => line.status !== "ok");
}

/** Order lines for the message, with option names in French for the staff. */
export function toOrderLines(priced: PricedLine[]): OrderLine[] {
  return priced.flatMap((line) =>
    line.status === "ok" && line.unitPrice !== null
      ? [
          {
            dish: line.line.dish,
            options: line.choiceLabels.map((label) => label.fr),
            quantity: line.line.quantity,
            unitPrice: line.unitPrice,
          },
        ]
      : [],
  );
}

/** The longest preparation time in the cart, for time slots. */
export function prepMinutes(priced: PricedLine[]): number[] {
  return priced.flatMap((line) => (line.dish?.prepMinutes ? [line.dish.prepMinutes] : []));
}
