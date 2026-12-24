import React from "react";
import { Wrench } from "lucide-react";
import { CollapsibleSection, OptionGroup } from "./ui";
import { PACKAGE_MANAGERS } from "../capabilities";
import type { StackConfiguration, PackageManager } from "../types";

export interface ProjectToolingSectionProps {
  config: StackConfiguration;
  expanded: boolean;
  onToggle: () => void;
  onSetPackageManager: (pm: PackageManager) => void;
}

export const ProjectToolingSection: React.FC<ProjectToolingSectionProps> = ({
  config,
  expanded,
  onToggle,
  onSetPackageManager,
}) => {
  const summaryBadges = [config.packageManager || "npm"];

  return (
    <CollapsibleSection
      id="project-tooling-section"
      icon={<Wrench className="h-4 w-4 text-accent" />}
      title="Project Tooling"
      summaryBadges={summaryBadges}
      expanded={expanded}
      onToggle={onToggle}
    >
      <div className="space-y-3">
        <div>
          <OptionGroup
            label="Node Package Manager"
            options={PACKAGE_MANAGERS}
            value={config.packageManager ?? "npm"}
            onChange={onSetPackageManager}
            config={config}
          />
          <p className="mt-2 text-[11px] text-text-muted">
            Package manager used for client scaffolding and dependency installation.
          </p>
        </div>
      </div>
    </CollapsibleSection>
  );
};
