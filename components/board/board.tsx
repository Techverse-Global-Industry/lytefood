"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ToggleGroup } from "@/components/ui/toggle-group";
import type { Dictionary } from "@/content/i18n/fr";
import { format } from "@/lib/i18n";
import { ordersCsv } from "@/lib/orders/csv";
import { unpackOrder } from "@/lib/orders/link";
import type { ReplyKind } from "@/lib/orders/replies";
import { DeviceOrderStore, KEEP_DAYS } from "@/lib/orders/store";
import { beninClock } from "@/lib/time";
import type { Branch, Order, Stage } from "@/lib/types";
import { useNow } from "@/lib/use-now";
import { DemandView } from "./demand-view";
import { OrderCard, type OrderChange } from "./order-card";
import { WalkInForm } from "./walk-in-form";

type Notice = { tone: "ok" | "error"; message: string };

type Props = { branches: Branch[]; text: Dictionary["board"] };

/** The branch this device serves, kept on the device. */
const BRANCH_KEY = "lyte:equipe-restaurant";
const ACTIVE: Stage[] = ["nouvelle", "preparation", "prete"];

function download(name: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * The staff board on this device. Opening a link from WhatsApp adds its order once, then clears
 * the link from the address bar so a reload or a screenshot does not carry it.
 */
export function Board({ branches, text }: Props) {
  const ids = useId();
  const now = useNow(30_000);
  const store = useRef<DeviceOrderStore | null>(null);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [branch, setBranch] = useState("all");
  const [view, setView] = useState<"orders" | "demand">("orders");
  const [replies, setReplies] = useState<Record<string, ReplyKind>>({});

  const refresh = useCallback(async () => {
    if (store.current) setOrders(await store.current.list());
  }, []);

  useEffect(() => {
    setBranch(localStorage.getItem(BRANCH_KEY) ?? "all");
    try {
      store.current = new DeviceOrderStore();
    } catch {
      setNotice({ tone: "error", message: text.storageError });
      setOrders([]);
      return;
    }
    const current = store.current;

    const importFromLink = async () => {
      const fragment = window.location.hash;
      if (fragment.length > 1) {
        const result = await unpackOrder(fragment);
        window.history.replaceState(null, "", window.location.pathname);
        if (result.ok) {
          const known = await current.get(result.order.id);
          await current.add(result.order);
          const template = known ? text.already : text.added;
          setNotice({ tone: "ok", message: format(template, { id: result.order.id }) });
        } else if (result.reason === "damaged") {
          setNotice({ tone: "error", message: text.damaged });
        }
      }
      await refresh();
    };

    const start = async () => {
      const removed = await current.removeOlderThan(
        new Date(Date.now() - KEEP_DAYS * 24 * 60 * 60 * 1000),
      );
      if (removed > 0)
        setNotice({ tone: "ok", message: format(text.removedOld, { count: removed }) });
      await importFromLink();
    };

    const fail = () => {
      setNotice({ tone: "error", message: text.storageError });
      setOrders([]);
    };
    start().catch(fail);
    const onHash = () => {
      importFromLink().catch(fail);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [text, refresh]);

  const chooseBranch = (slug: string) => {
    setBranch(slug);
    localStorage.setItem(BRANCH_KEY, slug);
  };

  /** Shows the change at once, then saves it, so a tick never lags behind the tap. */
  const change = async (id: string, update: OrderChange, reply: ReplyKind | null) => {
    setOrders((current) =>
      current
        ? current.map((order) => (order.id === id ? { ...order, ...update } : order))
        : current,
    );
    setReplies((current) => {
      const next = { ...current };
      if (reply) next[id] = reply;
      else if (update.stage) delete next[id];
      return next;
    });
    await store.current?.update(id, update);
  };

  const shown = (orders ?? []).filter((order) => branch === "all" || order.branch === branch);
  const done = shown.filter((order) => !ACTIVE.includes(order.stage));

  const exportCsv = () => {
    const day = now ? beninClock(now).date : "export";
    download(`commandes-${branch === "all" ? "lyte" : branch}-${day}.csv`, ordersCsv(shown));
  };

  const card = (order: Order) => (
    <li key={order.id}>
      <OrderCard
        order={order}
        now={now}
        reply={replies[order.id] ?? null}
        onChange={(update, reply) => {
          change(order.id, update, reply).catch(() => {
            setNotice({ tone: "error", message: text.storageError });
            refresh();
          });
        }}
        text={text}
      />
    </li>
  );

  return (
    <section className="mt-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1 font-semibold text-sm" htmlFor={`${ids}-branch`}>
          {text.deviceBranch}
          <select
            id={`${ids}-branch`}
            value={branch}
            onChange={(event) => chooseBranch(event.target.value)}
            className="min-h-12 rounded-xl border border-bois/30 bg-white px-3 font-normal text-base"
          >
            <option value="all">{text.allBranches}</option>
            {branches.map((option) => (
              <option key={option.slug} value={option.slug}>
                {option.name}
              </option>
            ))}
          </select>
        </label>
        <ToggleGroup
          label={text.title}
          value={view}
          onChange={setView}
          options={[
            { value: "orders", label: text.views.orders },
            { value: "demand", label: text.views.demand },
          ]}
        />
      </div>

      <div aria-live="polite">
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
      </div>

      {orders === null && <p>{text.loading}</p>}

      {orders !== null && view === "demand" && now && (
        <DemandView orders={shown} now={now} text={text} />
      )}

      {orders !== null && view === "orders" && (
        <>
          {now && (
            <WalkInForm
              branches={branches}
              branchSlug={branch === "all" ? (branches[0]?.slug ?? "") : branch}
              now={now}
              onCreate={async (order) => {
                await store.current?.add(order);
                await refresh();
              }}
              text={text}
            />
          )}
          {shown.length === 0 && <p>{text.empty}</p>}
          <div className="grid gap-5 lg:grid-cols-3">
            {(["nouvelle", "preparation", "prete"] as const).map((stage) => {
              const list = shown.filter((order) => order.stage === stage);
              return (
                <section key={stage} className="flex flex-col gap-3">
                  <h2 className="text-2xl">
                    {text.sections[stage]} ({list.length})
                  </h2>
                  <ul className="flex flex-col gap-3">{list.map(card)}</ul>
                </section>
              );
            })}
          </div>
          {done.length > 0 && (
            <details className="rounded-2xl bg-white/60 p-4">
              <summary className="min-h-11 cursor-pointer font-semibold text-xl">
                {format(text.sections.done, { count: done.length })}
              </summary>
              <ul className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">{done.map(card)}</ul>
            </details>
          )}
        </>
      )}

      <div className="flex flex-col items-start gap-2 border-bois/10 border-t pt-4 text-sm">
        <button
          type="button"
          onClick={exportCsv}
          disabled={shown.length === 0}
          className="min-h-12 rounded-full border-2 border-bleu px-5 font-semibold text-base text-bleu disabled:opacity-40"
        >
          {text.export}
        </button>
        <p>{text.exportHelp}</p>
      </div>
    </section>
  );
}
