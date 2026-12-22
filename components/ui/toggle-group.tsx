type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

/**
 * Real buttons for choosing one view, such as a moment of the day. The active one is marked
 * with the logo's rounded bar.
 */
export function ToggleGroup<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{label}</legend>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1.5 [scrollbar-width:none]">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={`relative min-h-11 shrink-0 rounded-full px-4 font-semibold ${
                active ? "bg-ananas text-bois" : "bg-white text-bois"
              }`}
            >
              {option.label}
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-4 -bottom-1 h-1 rounded-full bg-orange-logo"
                />
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
