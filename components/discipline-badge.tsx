import { DisciplineGlyph } from "@/components/glyphs";

export function DisciplineBadge({
  name,
  colorAccent,
  glyphKey,
}: {
  name: string;
  colorAccent: string;
  glyphKey: string;
}) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium"
      style={{
        borderColor: `color-mix(in oklab, ${colorAccent} 45%, transparent)`,
        background: `color-mix(in oklab, ${colorAccent} 12%, transparent)`,
        color: colorAccent,
      }}
    >
      <DisciplineGlyph glyphKey={glyphKey} className="h-3.5 w-3.5" />
      {name}
    </span>
  );
}
