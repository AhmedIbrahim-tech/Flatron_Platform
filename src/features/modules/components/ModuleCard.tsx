import { AlertTriangle } from "lucide-react";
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
      className={`grid w-full cursor-pointer gap-x-6 gap-y-1 px-3 py-4 text-left text-sm transition-colors sm:grid-cols-[13rem_1fr] ${
        isSelected ? "bg-accent-subtle" : "hover:bg-surface-hover"
      }`}
    >
      <span className="text-base font-semibold text-text-primary">{module.name}</span>
      <span className="text-text-secondary">
        {module.description}
        <span className="mt-1 flex flex-wrap gap-x-4 text-xs text-text-muted">
          {facts.join(" · ")}
          {!isCompatible && (
            <span className="flex items-center gap-1 font-medium text-warning">
              <AlertTriangle aria-hidden="true" className="h-3.5 w-3.5" />
              Not for this stack
            </span>
          )}
        </span>
      </span>
    </button>
  );
};
