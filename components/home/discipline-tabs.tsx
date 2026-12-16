"use client";

import { useState } from "react";
import { DisciplineCard } from "@/components/home/discipline-card";
import type { DisciplineSummary } from "@/lib/landing";

const TABS = [
  { value: "core", label: "Disciplines" },
  { value: "combined", label: "Double Degree Programs" },
] as const;

export function DisciplineTabs({
  coreDisciplines,
  combinedDegreeDisciplines,
}: {
  coreDisciplines: DisciplineSummary[];
  combinedDegreeDisciplines: DisciplineSummary[];
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]["value"]>("core");

  return (
    <div>
      <div className="segmented mb-6 max-w-full overflow-x-auto" role="tablist" aria-label="Program type">
        {TABS.map((t) => {
          const active = tab === t.value;
          return (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.value)}
              className="shrink-0 whitespace-nowrap"
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "core" && (
        <div key="coreDisciplines" className="stagger grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {coreDisciplines.map((d, i) => (
            <DisciplineCard key={d.slug} discipline={d} index={i} />
          ))}
        </div>
      )}

      {tab === "combined" && (
        <div key="combinedDegreeDisciplines" className="stagger grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {combinedDegreeDisciplines.map((d, i) => (
            <DisciplineCard key={d.slug} discipline={d} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
