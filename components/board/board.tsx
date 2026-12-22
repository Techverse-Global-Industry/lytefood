"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/content/i18n/fr";
import { format } from "@/lib/i18n";
import { unpackOrder } from "@/lib/orders/link";
import { DeviceOrderStore } from "@/lib/orders/store";
import type { Order } from "@/lib/types";
import { OrderCard } from "./order-card";

type Notice = { tone: "ok" | "error"; message: string };

type Props = { text: Dictionary["board"] };

/**
 * Orders on this device. Opening a link from WhatsApp adds its order once, then clears the
 * link from the address bar so a reload or a shared screenshot does not carry it.
 */
export function Board({ text }: Props) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    let store: DeviceOrderStore;
    try {
      store = new DeviceOrderStore();
    } catch {
      setNotice({ tone: "error", message: text.storageError });
      setOrders([]);
      return;
    }

    const importFromLink = async () => {
      const fragment = window.location.hash;
      if (fragment.length > 1) {
        const result = await unpackOrder(fragment);
        window.history.replaceState(null, "", window.location.pathname);
        if (result.ok) {
          const known = await store.get(result.order.id);
          await store.add(result.order);
          const template = known ? text.already : text.added;
          setNotice({ tone: "ok", message: format(template, { id: result.order.id }) });
        } else if (result.reason === "damaged") {
          setNotice({ tone: "error", message: text.damaged });
        }
      }
      setOrders(await store.list());
    };

    const run = () => {
      importFromLink().catch(() => {
        setNotice({ tone: "error", message: text.storageError });
        setOrders([]);
      });
    };
    run();
    window.addEventListener("hashchange", run);
    return () => window.removeEventListener("hashchange", run);
  }, [text]);

  return (
    <section className="mt-6 flex flex-col gap-4" aria-live="polite">
      {notice && (
        <p
          role={notice.tone === "error" ? "alert" : "status"}
          className={`rounded-2xl px-4 py-3 font-semibold ${
            notice.tone === "error" ? "bg-braise text-white" : "bg-ananas text-bois"
          }`}
        >
          {notice.message}
        </p>
      )}
      {orders === null && <p>{text.loading}</p>}
      {orders?.length === 0 && <p>{text.empty}</p>}
      {orders?.map((order) => (
        <OrderCard key={order.id} order={order} text={text} />
      ))}
    </section>
  );
}
