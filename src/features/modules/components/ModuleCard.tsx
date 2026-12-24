import { AlertTriangle, Check } from "lucide-react";
import type { ModuleDefinition } from "../types";

interface ModuleCardProps {
  module: ModuleDefinition;
  isSelected: boolean;
  isCompatible: boolean;
  onSelect: (module: ModuleDefinition) => void;
}

export const ModuleCard = ({
  module,
  isSelected,
  isCompatible,
  onSelect,
}: ModuleCardProps) => {
  const facts = [
    module.requiresBackend && ".NET backend",
    module.requiresFrontend && "Frontend",
    module.requires.length > 0 && `Needs ${module.requires.join(", ")}`,
  ].filter(Boolean);

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={() => onSelect(module)}
      className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
        isSelected
          ? "border-accent/80 bg-accent-subtle shadow-xs ring-1 ring-accent/30"
          : "border-border-subtle bg-surface shadow-xs hover:border-border-hover hover:bg-surface-secondary"
      }`}
    >
      <span className="block w-full">
        <span className="flex items-start justify-between gap-2">
          <span>
            <span className="flex items-center gap-2 font-heading text-sm font-bold tracking-tight text-text-primary">
              {module.name}
              {isSelected && (
                <Check aria-hidden="true" className="h-4 w-4 text-accent" />
              )}
            </span>
            <span className="font-mono text-[11px] text-text-muted">
              {module.id}
            </span>
          </span>
          <span className="rounded-md border border-info/20 bg-info/10 px-2 py-0.5 font-mono text-[11px] font-medium text-info">
            {module.category}
          </span>
        </span>
        <span className="mt-2.5 block text-xs leading-relaxed text-text-secondary">
          {module.description}
        </span>
      </span>

      <span className="mt-4 flex w-full flex-wrap items-center justify-between gap-1.5 border-t border-border-subtle pt-3 font-mono text-[11px] text-text-muted">
        <span>{facts.join(" · ")}</span>
        {!isCompatible && (
          <span className="flex items-center gap-1 font-semibold text-warning">
            <AlertTriangle aria-hidden="true" className="h-3 w-3" />
            Not for this stack
          </span>
        )}
      </span>
    </button>
  );
};
