"use client";

import { useState } from "react";
import type { Dictionary } from "@/content/i18n/fr";
import { isDemo } from "@/lib/demo";
import { demoWhatsAppNumber, replyUrl } from "@/lib/whatsapp";

type Props = { message: string; text: Dictionary["board"] };

/** A ready-made reply: copy it into the customer's chat, or open WhatsApp with it. */
export function ReplyBox({ message, text }: Props) {
  const [copied, setCopied] = useState(false);
  const href = replyUrl(message, isDemo, demoWhatsAppNumber);

  const copy = () => {
    navigator.clipboard
      ?.writeText(message)
      .then(() => setCopied(true))
      .catch(() => setCopied(false));
  };

  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-fond p-3">
      <p className="font-semibold text-sm">{text.reply}</p>
      <p>{message}</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={copy}
          className="min-h-11 rounded-full border-2 border-bleu px-4 font-semibold text-bleu"
        >
          {copied ? text.copied : text.copy}
        </button>
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-full bg-braise px-4 font-semibold text-white"
          >
            {text.sendReply}
          </a>
        )}
      </div>
    </div>
  );
}
