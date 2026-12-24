import { useState, type ReactNode } from "react";
import { Check, Layers, Layout, Server } from "lucide-react";
import { ArchitectureTree } from "@/features/stack-builder/components/ArchitectureTree";
import { BuilderTabs } from "@/features/stack-builder/components/ui/BuilderTabs";
import { STACK_PRESETS } from "@/features/stack-builder/presets";
import type { ProjectType } from "@/features/stack-builder/types";

const EXAMPLE = STACK_PRESETS["fullstack-react"].config;

const MODES: {
  id: ProjectType;
  label: string;
  icon: ReactNode;
  stack: string;
}[] = [
  {
    id: "fullstack",
    label: "Full Stack",
    icon: <Layers aria-hidden="true" className="h-3 w-3" />,
    stack: ".NET 10 Clean Architecture + React (Vite)",
  },
  {
    id: "backend",
    label: "Backend",
    icon: <Server aria-hidden="true" className="h-3 w-3" />,
    stack: ".NET 10 Clean Architecture API",
  },
  {
    id: "frontend",
    label: "Frontend",
    icon: <Layout aria-hidden="true" className="h-3 w-3" />,
    stack: "React (Vite) application",
  },
];

export const GeneratedProjectPreview = () => {
  const [mode, setMode] = useState<ProjectType>("fullstack");
  const { stack } = MODES.find(({ id }) => id === mode)!;

  return (
    <div className="flex animate-fade-in flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-card">
      <BuilderTabs
        label="Example project type"
        idPrefix="example-project"
        tabs={MODES}
        active={mode}
        onChange={setMode}
      />

      <div
        id="example-project-panel"
        role="tabpanel"
        aria-labelledby={`example-project-tab-${mode}`}
        tabIndex={0}
        className="min-h-[300px] overflow-x-auto code-surface"
      >
        <div className="border-b border-[var(--bg-code-border)] bg-[var(--bg-code-header)] px-4 py-2 font-mono text-[11px] text-slate-200">
          <span aria-hidden="true" className="font-semibold text-accent">
            {"$ "}
          </span>
          npx flatron {EXAMPLE.projectName} --type {mode}
        </div>
        <ArchitectureTree
          config={{ ...EXAMPLE, projectType: mode }}
          depth={mode === "fullstack" ? 2 : 1}
        />
      </div>

      <p className="flex items-center gap-1.5 border-t border-border-subtle px-4 py-3 font-mono text-[11px] text-text-secondary">
        <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-success" />
        {stack}
      </p>
    </div>
  );
};
