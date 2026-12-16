import type { SVGProps } from "react";

type GlyphProps = SVGProps<SVGSVGElement>;

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** First Year (Common) — orientation / a drafting compass rose. */
export function CompassGlyph(props: GlyphProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4v2M12 18v2M4 12h2M18 12h2" />
      <path d="M12 8l2 4-2 4-2-4z" />
    </svg>
  );
}

/** Chemical Engineering — a beaker. */
export function BeakerGlyph(props: GlyphProps) {
  return (
    <svg {...base} {...props}>
      <path d="M9 3h6M10 3v6l-4.5 8a1.5 1.5 0 0 0 1.3 2.2h10.4a1.5 1.5 0 0 0 1.3-2.2L14 9V3" />
      <path d="M7.5 15h9" />
      <circle cx="10.5" cy="12" r="0.4" fill="currentColor" />
      <circle cx="13" cy="18" r="0.4" fill="currentColor" />
    </svg>
  );
}

/** Civil Engineering — a Warren truss. */
export function TrussGlyph(props: GlyphProps) {
  return (
    <svg {...base} {...props}>
      <path d="M3 17h18M3 7h18" />
      <path d="M3 17 8 7l5 10 5-10" />
    </svg>
  );
}

/** Electrical Engineering — a lightning bolt. Registered under the "wave" key
 *  because that is the glyphKey stored on the discipline row. */
export function BoltGlyph(props: GlyphProps) {
  return (
    <svg {...base} {...props}>
      <path d="M13 2.5 5 13.5h6l-1 8 8-11h-6l1-8Z" />
    </svg>
  );
}

/** Green Process Engineering — a leaf. */
export function LeafGlyph(props: GlyphProps) {
  return (
    <svg {...base} {...props}>
      <path d="M5 19C5 10 11 4 20 4c0 9-6 15-15 15Z" />
      <path d="M5 19c3-4 6.5-7.5 11-11" />
    </svg>
  );
}

/** Integrated Engineering — a small connected node graph. */
export function NodeGraphGlyph(props: GlyphProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="6" cy="6" r="2" />
      <circle cx="18" cy="8" r="2" />
      <circle cx="8" cy="18" r="2" />
      <path d="M7.6 7.2 16.4 8.4M6.8 7.8 7.6 16.4M17.2 9.6 8.8 17.2" />
    </svg>
  );
}

/** Mechanical Engineering — a toothed gear (teeth drawn as one outline so it
 *  can't be mistaken for a sun at small sizes). */
export function GearGlyph(props: GlyphProps) {
  return (
    <svg {...base} {...props}>
      <path d="M18.49 9.38 21.03 10.24v3.52l-2.54.86-.05.12 1.19 2.4-2.49 2.49-2.4-1.19-.12.05-.86 2.54h-3.52l-.86-2.54-.12-.05-2.4 1.19-2.49-2.49 1.19-2.4-.05-.12-2.54-.86v-3.52l2.54-.86.05-.12-1.19-2.4 2.49-2.49 2.4 1.19.12-.05.86-2.54h3.52l.86 2.54.12.05 2.4-1.19 2.49 2.49-1.19 2.4Z" />
      <circle cx="12" cy="12" r="2.6" />
    </svg>
  );
}

/** Mechatronic Systems Engineering — an IC chip. */
export function ChipGlyph(props: GlyphProps) {
  return (
    <svg {...base} {...props}>
      <rect x="6" y="6" width="12" height="12" rx="1" />
      <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" />
    </svg>
  );
}

/** Software Engineering — angle brackets. */
export function BracketGlyph(props: GlyphProps) {
  return (
    <svg {...base} {...props}>
      <path d="M9 6 3 12l6 6M15 6l6 6-6 6" />
    </svg>
  );
}

/** AI Systems Engineering — a triangular neural net with an active node. */
export function NeuralGlyph(props: GlyphProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="5" r="2" />
      <circle cx="5" cy="18" r="2" />
      <circle cx="19" cy="18" r="2" />
      <path d="M10.6 6.7 6.4 16.3M13.4 6.7l4.2 9.6M7 18h10" />
      <circle cx="12" cy="12.5" r="1.2" fill="currentColor" />
    </svg>
  );
}

/** Biomedical Engineering — an EKG pulse line. */
export function PulseGlyph(props: GlyphProps) {
  return (
    <svg {...base} {...props}>
      <path d="M2 12h4l2-7 4 14 2-7h4l2 3h2" />
    </svg>
  );
}

export const GLYPHS = {
  compass: CompassGlyph,
  beaker: BeakerGlyph,
  truss: TrussGlyph,
  wave: BoltGlyph,
  leaf: LeafGlyph,
  "node-graph": NodeGraphGlyph,
  gear: GearGlyph,
  chip: ChipGlyph,
  bracket: BracketGlyph,
  neural: NeuralGlyph,
  pulse: PulseGlyph,
} as const;

export type GlyphKey = keyof typeof GLYPHS;

export function DisciplineGlyph({
  glyphKey,
  ...props
}: GlyphProps & { glyphKey: string }) {
  const Glyph = GLYPHS[glyphKey as GlyphKey] ?? CompassGlyph;
  return <Glyph {...props} />;
}
