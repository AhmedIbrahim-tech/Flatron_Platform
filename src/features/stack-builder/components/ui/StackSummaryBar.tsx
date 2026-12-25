import React from "react";
import { generateStackSummary, type SummaryChip } from "../../capabilities";
import type { StackConfiguration } from "../../types";

const GROUPS: { category: SummaryChip["category"]; label: string }[] = [
  { category: "project", label: "Project" },
  { category: "backend", label: "Backend" },
  { category: "frontend", label: "Frontend" },
  { category: "advanced", label: "Extras" },
];

const chipText = ({ label, detail }: SummaryChip) => (detail ? `${label} (${detail})` : label);

export const StackSummaryBar: React.FC<{ config: StackConfiguration }> = ({ config }) => {
  const chips = generateStackSummary(config);

  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-2 border-y border-border-subtle py-3 text-sm">
      {GROUPS.map(({ category, label }) => {
        const items = chips.filter((chip) => chip.category === category);
        return items.length > 0 ? (
          <div key={category} className="flex gap-2">
            <dt className="text-text-muted">{label}</dt>
            <dd>{items.map(chipText).join(", ")}</dd>
          </div>
        ) : null;
      })}
    </dl>
  );
};
