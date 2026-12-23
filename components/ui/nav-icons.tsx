const common = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function HomeIcon() {
  return (
    <svg aria-hidden="true" {...common}>
      <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
    </svg>
  );
}

/** Three lines: more pages of the site. */
export function MenuIcon() {
  return (
    <svg aria-hidden="true" {...common}>
      <path d="M5 6h14M5 12h14M5 18h9" />
    </svg>
  );
}

/** A fork and a knife: the food menu, kept apart from the three lines of the site menu. */
export function CutleryIcon() {
  return (
    <svg aria-hidden="true" {...common}>
      <path d="M5 3v6a3 3 0 0 0 6 0V3" />
      <path d="M8 3v18" />
      <path d="M19 21V3c-2.5 1-4 4-4 8h4" />
    </svg>
  );
}

export function BagIcon() {
  return (
    <svg aria-hidden="true" {...common}>
      <path d="M5 8h14l-1 12H6z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

export function ReceiptIcon() {
  return (
    <svg aria-hidden="true" {...common}>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
      <path d="M9 8h6M9 12h6" />
    </svg>
  );
}
