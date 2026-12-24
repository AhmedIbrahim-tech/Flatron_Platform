import { useState } from "react";
import { Terminal, AlertOctagon, AlertTriangle } from "lucide-react";
import { useStackBuilderStore } from "@/features/stack-builder/store/stackBuilderStore";
import { CodeBlock } from "@/shared/components/ui/CodeBlock";
import type { FeatureDefinition } from "../types";
import {
  buildFeatureCliCommand,
  buildInteractiveFeatureCommand,
  type FeatureValidationResult,
} from "../command-builder";
import { detectShell, type Shell } from "../shell";

interface FeatureReviewPanelProps {
  feature: FeatureDefinition;
  validation: FeatureValidationResult;
}

type CommandMode = "exact" | "wizard";

function ChoiceButton({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`cursor-pointer rounded-md border px-2 py-0.5 font-medium transition-all ${
        pressed
          ? "border-border-subtle bg-surface font-bold text-text-primary shadow-xs"
          : "border-transparent text-text-muted hover:text-text-primary"
      }`}
    >
      {children}
    </button>
  );
}

export const FeatureReviewPanel: React.FC<FeatureReviewPanelProps> = ({
  feature,
  validation,
}) => {
  const [mode, setMode] = useState<CommandMode>("exact");
  const [shell, setShell] = useState<Shell>(detectShell);
  const projectName = useStackBuilderStore(
    (state) => state.config.projectName.trim() || "nexus-app",
  );

  const buildCommand = (target: Shell) =>
    mode === "wizard"
      ? buildInteractiveFeatureCommand(feature.name, target)
      : buildFeatureCliCommand(feature, target);
  const command = buildCommand(shell);
  // Most commands read the same everywhere; ask only when they do not.
  const dependsOnShell = buildCommand("bash") !== buildCommand("powershell");

  const relationsCount = feature.fields.filter((f) => f.kind === "relationship").length;
  const enumsCount = feature.fields.filter((f) => f.kind === "enum").length;

  return (
    <aside className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-card space-y-4">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between">
          <span className="font-heading text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-1.5">
            <Terminal className="h-3.5 w-3.5 text-accent" />
            <span>CLI Scaffolding</span>
          </span>
          <div
            role="group"
            aria-label="Command style"
            className="flex rounded-lg border border-border-subtle bg-surface-secondary p-0.5 text-xs"
          >
            <ChoiceButton pressed={mode === "exact"} onClick={() => setMode("exact")}>
              Exact Flags
            </ChoiceButton>
            <ChoiceButton pressed={mode === "wizard"} onClick={() => setMode("wizard")}>
              Wizard
            </ChoiceButton>
          </div>
        </div>

        {/* Validation Banner */}
        {!validation.isValid && (
          <div role="alert" className="mt-3 rounded-xl border border-danger/40 bg-danger/10 p-3.5 text-xs text-danger shadow-xs">
            <div className="mb-1.5 flex items-center gap-1.5 font-bold font-heading">
              <AlertOctagon className="h-4 w-4 shrink-0" />
              <span>Fix validation errors ({validation.errors.length})</span>
            </div>
            <ul className="list-disc space-y-1 pl-4 font-mono text-[11px]">
              {validation.errors.map((err, idx) => (
                <li key={idx}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {validation.isValid ? (
          <div className="mt-3 space-y-2">
            {dependsOnShell && (
              <div
                role="group"
                aria-label="Terminal"
                className="flex w-fit rounded-lg border border-border-subtle bg-surface-secondary p-0.5 text-xs"
              >
                <ChoiceButton pressed={shell === "bash"} onClick={() => setShell("bash")}>
                  Bash / Zsh
                </ChoiceButton>
                <ChoiceButton
                  pressed={shell === "powershell"}
                  onClick={() => setShell("powershell")}
                >
                  PowerShell
                </ChoiceButton>
              </div>
            )}
            <CodeBlock code={command} language="bash" filename="terminal" wrap />
          </div>
        ) : (
          <p className="mt-3 rounded-xl border border-border-subtle bg-surface-secondary p-3.5 text-xs text-text-muted">
            Resolve the errors above to get the command.
          </p>
        )}

        {/* Non-blocking CLI prerequisite warnings (e.g. relationship target entities) */}
        {validation.isValid && validation.warnings.length > 0 && (
          <div className="mt-3 rounded-xl border border-warning/40 bg-warning/10 p-3 text-xs text-warning shadow-xs">
            <div className="mb-1 flex items-center gap-1.5 font-bold font-heading">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>Before you run it</span>
            </div>
            <ul className="list-disc space-y-1 pl-4 text-[11px] font-sans">
              {validation.warnings.map((warn, idx) => (
                <li key={idx}>{warn}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Feature Specification Summary — Clean Definition List */}
      <div className="border-t border-border-subtle pt-4">
        <h3 className="font-heading text-xs font-bold text-text-muted uppercase tracking-wider mb-3">
          Blueprint Summary
        </h3>

        <dl className="space-y-2 text-xs">
          <div className="flex items-center justify-between py-1 border-b border-border-subtle">
            <dt className="text-text-muted font-mono text-[11px]">Entity Model</dt>
            <dd className="font-bold text-text-primary font-mono">{feature.name || "None"}</dd>
          </div>
          <div className="flex items-center justify-between py-1 border-b border-border-subtle">
            <dt className="text-text-muted font-mono text-[11px]">Layer Target</dt>
            <dd className="font-semibold text-text-primary capitalize">{feature.mode}</dd>
          </div>
          <div className="flex items-center justify-between py-1 border-b border-border-subtle">
            <dt className="text-text-muted font-mono text-[11px]">Fields Count</dt>
            <dd className="font-mono text-text-primary font-semibold">{feature.fields.length}</dd>
          </div>
          <div className="flex items-center justify-between py-1 border-b border-border-subtle">
            <dt className="text-text-muted font-mono text-[11px]">Relationships</dt>
            <dd className="font-mono text-text-primary font-semibold">{relationsCount}</dd>
          </div>
          <div className="flex items-center justify-between py-1">
            <dt className="text-text-muted font-mono text-[11px]">Enums</dt>
            <dd className="font-mono text-text-primary font-semibold">{enumsCount}</dd>
          </div>
        </dl>
      </div>

      {/* Direct workflow notice */}
      <div className="rounded-xl border border-border-subtle bg-surface-secondary/70 p-3.5 text-xs text-text-secondary font-sans">
        <div className="text-text-primary font-bold mb-1.5 flex items-center gap-1.5 font-heading">
          <span>Execution Workflow:</span>
        </div>
        <ol className="list-decimal pl-4 space-y-1 text-text-secondary text-[11px]">
          <li>
            Open a terminal in your project folder (
            <code className="font-mono text-accent">cd {projectName}</code>)
          </li>
          <li>Run the command above</li>
          <li>
            {feature.dryRun
              ? "Review the listed files; nothing is written with --dry-run"
              : "Review the generated files and build the project"}
          </li>
        </ol>
      </div>
    </aside>
  );
};
