type Props = {
  /** The wa.me address, or null while it is being prepared or when sending is off */
  href: string | null;
  label: string;
  /** Shown under the turned-off button to say why */
  reason?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
};

const shape =
  "inline-flex min-h-12 items-center justify-center rounded-full px-6 font-semibold text-base";

const looks = {
  primary: "bg-braise text-white",
  secondary: "border-2 border-bleu bg-white text-bleu",
};

/**
 * A real link the visitor taps, because phones often block a window that opens by itself.
 * Without an address it becomes a turned-off button with the reason under it.
 */
export function WhatsAppLink({ href, label, reason, onClick, variant = "primary" }: Props) {
  if (!href) {
    return (
      <div className="flex flex-col items-start gap-2">
        <button
          type="button"
          disabled
          className={`${shape} cursor-not-allowed bg-bois/10 text-bois`}
        >
          {label}
        </button>
        {reason && (
          <p role="status" className="text-sm">
            {reason}
          </p>
        )}
      </div>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className={`${shape} ${looks[variant]}`}
    >
      {label}
    </a>
  );
}
