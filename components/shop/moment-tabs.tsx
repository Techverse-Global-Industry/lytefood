import { ToggleGroup } from "@/components/ui/toggle-group";
import type { Dictionary } from "@/content/i18n/fr";
import { MOMENTS } from "@/lib/moment";
import type { Moment } from "@/lib/types";

type Props = {
  value: Moment;
  onChange: (moment: Moment) => void;
  label: string;
  names: Dictionary["moments"];
};

/** Matin, Midi, Goûter, Soir, as buttons, so nobody has to scroll to see dinner. */
export function MomentTabs({ value, onChange, label, names }: Props) {
  return (
    <ToggleGroup
      label={label}
      value={value}
      onChange={onChange}
      options={MOMENTS.map((moment) => ({ value: moment, label: names[moment] }))}
    />
  );
}
