import { type MarkTone, markBars } from "@/lib/brand/mark";

/** A touch thicker than the 3D bars, so the mark holds up at header size. */
const THICKNESS = 0.5;
/** Tight around the upright logo, rounded ends included; y runs up from the orange bar. */
const VIEW = { left: -3.72, top: 3.78, width: 7.44, height: 6.04 };

type Props = {
  /** "logo" on white and linen; "on-blue" on night blue */
  tone?: MarkTone;
  className?: string;
};

/** The LYTE table mark, drawn from the logo's bar measurements. Decorative: name it beside it. */
export function LogoMark({ tone = "logo", className = "" }: Props) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={`${VIEW.left} ${-VIEW.top} ${VIEW.width} ${VIEW.height}`}
      className={className}
    >
      <g transform="scale(1 -1)">
        {markBars(tone, THICKNESS).map((bar) => (
          <rect
            key={bar.id}
            x={bar.x}
            y={bar.y}
            width={bar.width}
            height={bar.height}
            rx={bar.height / 2}
            fill={bar.fill}
            transform={bar.transform}
          />
        ))}
      </g>
    </svg>
  );
}
