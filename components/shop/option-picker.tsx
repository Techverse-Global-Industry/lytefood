import { useId } from "react";
import type { Locale } from "@/lib/i18n";
import { formatPrice } from "@/lib/money";
import type { DishOption } from "@/lib/types";

type Props = {
  options: DishOption[];
  choices: number[];
  onChange: (choices: number[]) => void;
  locale: Locale;
};

/** One choice per option list, with any extra cost beside it. */
export function OptionPicker({ options, choices, onChange, locale }: Props) {
  const id = useId();

  return (
    <div className="flex flex-col gap-4">
      {options.map((option, optionIndex) => (
        <fieldset key={option.name.fr} className="flex flex-col gap-2">
          <legend className="mb-1 font-semibold">{option.name[locale]}</legend>
          <div className="flex flex-wrap gap-2">
            {option.choices.map((choice, choiceIndex) => {
              const checked = choices[optionIndex] === choiceIndex;
              return (
                <label
                  key={choice.label.fr}
                  className={`flex min-h-11 cursor-pointer items-center rounded-xl border px-4 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-bleu has-[:focus-visible]:outline-offset-2 ${
                    checked ? "border-bleu bg-bleu text-white" : "border-bois/30 bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name={`${id}-${optionIndex}`}
                    checked={checked}
                    onChange={() =>
                      onChange(
                        options.map((_, index) =>
                          index === optionIndex ? choiceIndex : (choices[index] ?? 0),
                        ),
                      )
                    }
                    className="sr-only"
                  />
                  {choice.label[locale]}
                  {choice.extra > 0 && (
                    <span className="ml-1.5 text-sm">+{formatPrice(choice.extra, locale)}</span>
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
