"use client";

import { useEffect, useId, useState } from "react";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import type { Dictionary } from "@/content/i18n/fr";
import { isDemo } from "@/lib/demo";
import { format } from "@/lib/i18n";
import { boardLink, packOrder } from "@/lib/orders/link";
import { trialOrder } from "@/lib/orders/trial";
import type { Branch } from "@/lib/types";
import { demoWhatsAppNumber, orderMessage, recipientFor, whatsappUrl } from "@/lib/whatsapp";

const SIZES = [1, 5, 20] as const;

type Props = {
  branches: Branch[];
  text: Dictionary["trial"];
  whatsappText: Dictionary["whatsapp"];
};

type Prepared = { message: string; linkLength: number };

/** Builds a sample order and its WhatsApp message, to test the link between two devices. */
export function TrialOrder({ branches, text, whatsappText }: Props) {
  const ids = useId();
  const [branchSlug, setBranchSlug] = useState(branches[0]?.slug ?? "");
  const [size, setSize] = useState<number>(5);
  const [name, setName] = useState(text.defaultName);
  const [prepared, setPrepared] = useState<Prepared | null>(null);

  const branch = branches.find((candidate) => candidate.slug === branchSlug);
  const customerName = name.trim() || text.defaultName;

  useEffect(() => {
    if (!branch) return;
    let current = true;
    setPrepared(null);
    const order = trialOrder(branch, size, customerName, new Date());
    packOrder(order).then((packed) => {
      if (!current) return;
      const link = boardLink(window.location.origin, packed);
      setPrepared({ message: orderMessage(order, branch, link), linkLength: link.length });
    });
    return () => {
      current = false;
    };
  }, [branch, size, customerName]);

  const recipient = branch ? recipientFor(branch, isDemo, demoWhatsAppNumber) : null;
  const href = prepared && recipient?.ok ? whatsappUrl(recipient.number, prepared.message) : null;
  const reason =
    recipient && !recipient.ok
      ? whatsappText[
          recipient.reason === "demo-number-missing" ? "demoNumberMissing" : "branchNumberMissing"
        ]
      : whatsappText.preparing;

  return (
    <div className="mt-6 flex flex-col gap-5">
      <label className="flex flex-col gap-1 font-semibold" htmlFor={`${ids}-branch`}>
        {text.branch}
        <select
          id={`${ids}-branch`}
          value={branchSlug}
          onChange={(event) => setBranchSlug(event.target.value)}
          className="min-h-12 rounded-xl border border-bois/30 bg-white px-3 font-normal"
        >
          {branches.map((option) => (
            <option key={option.slug} value={option.slug}>
              {option.name}
            </option>
          ))}
        </select>
      </label>

      <fieldset className="flex flex-col gap-1">
        <legend className="font-semibold">{text.size}</legend>
        <div className="flex gap-2">
          {SIZES.map((option) => (
            <label
              key={option}
              className={`flex min-h-12 min-w-14 cursor-pointer items-center justify-center rounded-xl border px-4 font-semibold ${
                size === option ? "border-bleu bg-bleu text-white" : "border-bois/30 bg-white"
              }`}
            >
              <input
                type="radio"
                name={`${ids}-size`}
                value={option}
                checked={size === option}
                onChange={() => setSize(option)}
                className="sr-only"
              />
              {option}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-1 font-semibold" htmlFor={`${ids}-name`}>
        {text.name}
        <input
          id={`${ids}-name`}
          value={name}
          maxLength={60}
          onChange={(event) => setName(event.target.value)}
          className="min-h-12 rounded-xl border border-bois/30 bg-white px-3 font-normal"
        />
      </label>

      <WhatsAppLink href={href} label={whatsappText.open} reason={href ? undefined : reason} />

      {prepared && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xl">{text.message}</h2>
          <p className="text-sm">{format(text.linkLength, { count: prepared.linkLength })}</p>
          <pre className="whitespace-pre-wrap break-all rounded-2xl bg-white p-4 font-sans text-sm">
            {prepared.message}
          </pre>
        </section>
      )}
    </div>
  );
}
