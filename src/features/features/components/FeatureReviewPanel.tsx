import { useState } from "react";
import { AlertOctagon, AlertTriangle } from "lucide-react";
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
      className={`cursor-pointer rounded-md border px-2 py-0.5 font-medium transition-colors ${
        pressed
          ? "border-border-subtle bg-surface font-semibold text-text-primary"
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
  const dependsOnShell = buildCommand("bash") !== buildCommand("powershell");

  const relationsCount = feature.fields.filter((f) => f.kind === "relationship").length;
  const enumsCount = feature.fields.filter((f) => f.kind === "enum").length;

  return (
    <aside className="rounded-lg border border-border-subtle bg-surface p-5 space-y-4">
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-base">Command</h2>
          <div
            role="group"
            aria-label="Command style"
            className="flex rounded-lg border border-border-subtle bg-surface-secondary p-0.5 text-xs"
          >
            <ChoiceButton pressed={mode === "exact"} onClick={() => setMode("exact")}>
              Exact command
            </ChoiceButton>
            <ChoiceButton pressed={mode === "wizard"} onClick={() => setMode("wizard")}>
              Wizard
            </ChoiceButton>
          </div>
        </div>

        {!validation.isValid && (
          <div role="alert" className="mt-3 rounded-lg border border-danger/40 bg-danger/10 p-3.5 text-xs text-danger">
            <div className="mb-1.5 flex items-center gap-1.5 font-semibold">
              <AlertOctagon className="h-4 w-4 shrink-0" />
              <span>Fix validation errors ({validation.errors.length})</span>
            </div>
            <ul className="list-disc space-y-1 pl-4 text-xs">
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
          <p className="mt-3 rounded-lg border border-border-subtle bg-surface-secondary p-3.5 text-xs text-text-muted">
            Resolve the errors above to get the command.
          </p>
        )}

        {validation.isValid && validation.warnings.length > 0 && (
          <div className="mt-3 rounded-lg border border-warning/40 bg-warning/10 p-3 text-xs text-warning">
            <div className="mb-1 flex items-center gap-1.5 font-semibold">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>Before you run it</span>
            </div>
            <ul className="list-disc space-y-1 pl-4 text-xs">
              {validation.warnings.map((warn, idx) => (
                <li key={idx}>{warn}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="border-t border-border-subtle pt-4">
        <h3 className="mb-2 text-sm font-semibold">
          Summary
        </h3>

        <dl className="text-sm">
          <div className="flex items-center justify-between border-b border-border-subtle py-1.5">
            <dt className="text-text-muted">Entity</dt>
            <dd className="font-semibold text-text-primary">{feature.name || "None"}</dd>
          </div>
          <div className="flex items-center justify-between border-b border-border-subtle py-1.5">
            <dt className="text-text-muted">Creates</dt>
            <dd className="font-semibold text-text-primary capitalize">{feature.mode}</dd>
          </div>
          <div className="flex items-center justify-between border-b border-border-subtle py-1.5">
            <dt className="text-text-muted">Fields</dt>
            <dd className="text-text-primary font-semibold">{feature.fields.length}</dd>
          </div>
          <div className="flex items-center justify-between border-b border-border-subtle py-1.5">
            <dt className="text-text-muted">Relationships</dt>
            <dd className="text-text-primary font-semibold">{relationsCount}</dd>
          </div>
          <div className="flex items-center justify-between py-1">
            <dt className="text-text-muted">Enums</dt>
            <dd className="text-text-primary font-semibold">{enumsCount}</dd>
          </div>
        </dl>
      </div>

      <div className="border-t border-border-subtle pt-4 text-sm text-text-secondary">
        <div className="mb-2 font-semibold text-text-primary">
          <span>How to run it</span>
        </div>
        <ol className="list-decimal pl-4 space-y-1">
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
