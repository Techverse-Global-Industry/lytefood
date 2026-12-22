import type { Dictionary } from "@/content/i18n/fr";
import { format } from "@/lib/i18n";
import { getBranch, getDish } from "@/lib/menu";
import { formatPrice } from "@/lib/money";
import type { Order } from "@/lib/types";
import { formatTime } from "@/lib/whatsapp";

type Props = {
  order: Order;
  text: Dictionary["board"];
};

export function OrderCard({ order, text }: Props) {
  const branch = getBranch(order.branch)?.name ?? order.branch;

  return (
    <article className="rounded-2xl bg-white p-4 shadow-sm">
      <header className="flex items-baseline justify-between gap-3">
        <h2 className="text-2xl">{order.id}</h2>
        <span className="rounded-full bg-ananas px-3 py-1 font-semibold text-sm">
          {text.stages[order.stage]}
        </span>
      </header>
      <p className="mt-1 text-sm">
        {branch} · {text.modes[order.mode]} ·{" "}
        <strong>{format(text.due, { time: formatTime(order.dueAt) })}</strong>
      </p>
      <ul className="mt-3 divide-y divide-bois/10">
        {order.lines.map((line, index) => (
          // Lines never move within an order, and two lines can be identical.
          // biome-ignore lint/suspicious/noArrayIndexKey: see above
          <li key={index} className="flex gap-3 py-1.5">
            <span className="w-8 shrink-0 font-semibold">{line.quantity} ×</span>
            <span>
              {getDish(line.dish)?.name.fr ?? line.dish}
              {line.options.length > 0 && (
                <span className="block text-sm">{line.options.join(", ")}</span>
              )}
            </span>
          </li>
        ))}
      </ul>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        <dt>{text.customer}</dt>
        <dd className="font-semibold">
          {order.customer.name}
          {order.customer.area && `, ${order.customer.area}`}
        </dd>
        {order.customer.note && (
          <>
            <dt>{text.note}</dt>
            <dd>{order.customer.note}</dd>
          </>
        )}
        <dt>{text.total}</dt>
        <dd className="font-semibold">{formatPrice(order.total, "fr")}</dd>
      </dl>
    </article>
  );
}
