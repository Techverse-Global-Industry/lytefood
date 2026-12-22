import { MAX_QUANTITY } from "@/lib/cart-lines";

type Props = {
  value: number;
  onChange: (value: number) => void;
  label: string;
  less: string;
  more: string;
  min?: number;
  max?: number;
};

const button =
  "flex size-11 items-center justify-center rounded-full font-semibold text-xl disabled:opacity-35";

export function QuantityStepper({
  value,
  onChange,
  label,
  less,
  more,
  min = 1,
  max = MAX_QUANTITY,
}: Props) {
  return (
    <fieldset className="inline-block">
      <legend className="sr-only">{label}</legend>
      <div className="inline-flex items-center rounded-full border border-bois/30 bg-white">
        <button
          type="button"
          aria-label={less}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
          className={button}
        >
          −
        </button>
        <output aria-live="polite" className="w-8 text-center font-semibold">
          {value}
        </output>
        <button
          type="button"
          aria-label={more}
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
          className={button}
        >
          +
        </button>
      </div>
    </fieldset>
  );
}
