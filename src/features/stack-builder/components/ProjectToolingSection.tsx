import React from "react";
import { CollapsibleSection, OptionGroup } from "./ui";
import { PACKAGE_MANAGERS } from "../capabilities";
import type { StackConfiguration, PackageManager } from "../types";

interface ProjectToolingSectionProps {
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
      title="Project Tooling"
      summaryBadges={summaryBadges}
      expanded={expanded}
      onToggle={onToggle}
    >
      <div className="space-y-3">
        <div>
          <OptionGroup
            label="Package manager"
            options={PACKAGE_MANAGERS}
            value={config.packageManager ?? "npm"}
            onChange={onSetPackageManager}
            config={config}
          />
          <p className="mt-2 text-xs text-text-muted">
            Package manager used for client scaffolding and dependency installation.
          </p>
        </div>
      </div>
    </CollapsibleSection>
  );
};
