import React from "react";
import { Layers, Server, Layout, AlertOctagon } from "lucide-react";
import { CollapsibleSection, OptionGroup } from "./ui";
import { PROJECT_MODES } from "../capabilities";
import type { ProjectType, StackConfiguration, ValidationResult } from "../types";

interface ProjectSectionProps {
  config: StackConfiguration;
  validation: ValidationResult;
  expanded: boolean;
  onToggle: () => void;
  onSetName: (name: string) => void;
  onSetType: (type: ProjectType) => void;
}

export const ProjectSection: React.FC<ProjectSectionProps> = ({
  config,
  validation,
  expanded,
  onToggle,
  onSetName,
  onSetType,
}) => {
  const projectNameError = validation.errors.find((err) =>
    err.toLowerCase().includes("project name"),
  );

  const modeIcons = {
    fullstack: <Layers className="h-4 w-4" />,
    backend: <Server className="h-4 w-4" />,
    frontend: <Layout className="h-4 w-4" />,
  };

  const modeLabel =
    config.projectType === "fullstack"
      ? "Full Stack"
      : config.projectType === "backend"
        ? "Backend Only"
        : "Frontend Only";

  return (
    <CollapsibleSection
      id="project-section"
      title="Project Scope"
      summaryBadges={[modeLabel, config.projectName || "nexus-app"]}
      expanded={expanded}
      onToggle={onToggle}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="projectName"
            className="mb-2 block text-sm font-medium text-text-primary"
          >
            Project Name <span className="text-danger">*</span>
          </label>
          <input
            id="projectName"
            type="text"
            value={config.projectName}
            onChange={(e) => onSetName(e.target.value)}
            placeholder="e.g. nexus-app"
            spellCheck={false}
            autoComplete="off"
            aria-invalid={Boolean(projectNameError)}
            aria-describedby="projectName-hint"
            className={`w-full rounded-lg border bg-surface px-3.5 py-2 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:ring-2 ${
              projectNameError
                ? "border-danger focus:border-danger focus:ring-danger/30"
                : "border-border-hover focus:border-accent focus:ring-accent/30 focus:bg-surface"
            }`}
          />
          {projectNameError ? (
            <p
              id="projectName-hint"
              role="alert"
              className="mt-1.5 flex items-center gap-1 text-xs text-danger"
            >
              <AlertOctagon className="h-3 w-3 shrink-0" />
              <span>{projectNameError}</span>
            </p>
          ) : (
            <p id="projectName-hint" className="mt-1.5 text-xs text-text-muted">
              Names the folder and the C# namespaces.
            </p>
          )}
        </div>

        <div>
          <span className="mb-2 block text-sm font-medium text-text-primary">
            Target Framework
          </span>
          <p className="py-2 text-sm">.NET 10 with C# 14</p>
        </div>
      </div>

      <div className="pt-2">
        <OptionGroup
          label="Scope"
          options={PROJECT_MODES}
          value={config.projectType}
          onChange={onSetType}
          config={config}
          variant="card"
          icons={modeIcons}
          className="relative grid grid-cols-1 gap-2.5 sm:grid-cols-3"
        />
      </div>
    </CollapsibleSection>
  );
};
