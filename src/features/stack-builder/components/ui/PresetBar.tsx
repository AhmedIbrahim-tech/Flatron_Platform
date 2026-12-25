import React from "react";
import { STACK_PRESETS } from "../../presets";
import { isPresetActive } from "../../capabilities";
import type { StackConfiguration } from "../../types";

interface PresetBarProps {
  config: StackConfiguration;
  onSelectPreset: (presetId: string) => void;
}

export const PresetBar: React.FC<PresetBarProps> = ({
  config,
  onSelectPreset,
}) => {
  const presetsList = Object.values(STACK_PRESETS);
  const activePreset = presetsList.find((p) => isPresetActive(p, config));

  return (
    <div className="w-full">
      <p className="mb-2 text-sm">
        <span className="font-medium">Start from</span>{" "}
        <span className="text-text-muted">
          {activePreset ? activePreset.fullName : "your own combination"}
        </span>
      </p>

      <div className="flex flex-wrap gap-2">
        {presetsList.map((preset) => {
          const isSelected = isPresetActive(preset, config);
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset.id)}
              aria-pressed={isSelected}
              title={preset.description}
              className={`min-h-10 cursor-pointer rounded-lg border px-3 text-sm transition-colors ${
                isSelected
                  ? "border-accent bg-accent-subtle font-medium text-text-primary"
                  : "border-border-main bg-surface text-text-secondary hover:border-border-hover hover:text-text-primary"
              }`}
            >
              {preset.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};
