import React, { Fragment, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy } from "lucide-react";
import { ArchitectureTree } from "@/features/stack-builder/components/ArchitectureTree";
import { BuilderTabs } from "@/features/stack-builder/components/ui/BuilderTabs";
import { buildCliCommand } from "@/features/stack-builder/capabilities";
import { STACK_PRESETS } from "@/features/stack-builder/presets";
import { useCopy } from "@/shared/hooks/useCopy";

type Runner = "npx" | "npm" | "pnpm";

const RUNNERS: { id: Runner; label: string }[] = [
  { id: "npx", label: "npx" },
  { id: "npm", label: "npm global" },
  { id: "pnpm", label: "pnpm dlx" },
];

const RUN_WITH: Record<Runner, string> = {
  npx: "npx flatron",
  npm: "npm install -g flatron\nflatron",
  pnpm: "pnpm dlx flatron",
};

const PRESETS = Object.values(STACK_PRESETS);

export const Hero: React.FC = () => {
  const [runner, setRunner] = useState<Runner>("npx");
  const [preset, setPreset] = useState(PRESETS[0]);
  const { copied, copy } = useCopy("Command copied to clipboard");

  const command = buildCliCommand(preset.config).replace(/^npx flatron/, RUN_WITH[runner]);

  return (
    <section className="hero code-surface text-code">
      <div className="app-container grid grid-cols-1 lg:grid-cols-2">
        <div className="min-w-0 py-12 sm:py-16 lg:py-20 lg:pr-14">
          <h1 className="text-4xl leading-[1.1] text-code sm:text-5xl">
            One command, a complete .NET solution
          </h1>
          <p className="mt-5 max-w-lg text-base text-code-muted sm:text-lg">
            Flatron writes the API, the React or Angular client and the login
            between them as ordinary source code in your folder.
          </p>

          <div role="group" aria-label="Start from" className="mt-8 flex flex-wrap gap-2">
            {PRESETS.map((option) => {
              const selected = option.id === preset.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setPreset(option)}
                  className={`min-h-10 cursor-pointer rounded-lg border px-3 text-sm transition-colors ${
                    selected
                      ? "border-code bg-code font-medium text-(--bg-code)"
                      : "border-(--bg-code-border) text-code hover:border-code-muted"
                  }`}
                >
                  {option.name}
                </button>
              );
            })}
          </div>

          <div className="mt-4 border border-(--bg-code-border) rounded-lg">
            <BuilderTabs
              label="Installation method"
              idPrefix="install-command"
              tabs={RUNNERS}
              active={runner}
              onChange={setRunner}
              onDark
              trailing={
                <button
                  onClick={() => copy(command)}
                  type="button"
                  aria-label="Copy command"
                  className="flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm text-code hover:bg-white/10"
                >
                  {copied ? (
                    <Check aria-hidden="true" className="h-4 w-4 text-success" />
                  ) : (
                    <Copy aria-hidden="true" className="h-4 w-4" />
                  )}
                  {copied ? "Copied" : "Copy"}
                </button>
              }
            />
            <div
              id="install-command-panel"
              role="tabpanel"
              aria-labelledby={`install-command-tab-${runner}`}
              tabIndex={0}
              className="min-h-32 p-4 font-mono text-xs leading-relaxed break-words whitespace-pre-wrap sm:text-sm"
            >
              {command.split(" ").map((part, index) => (
                <Fragment key={index}>
                  {index > 0 && " "}
                  <span className="whitespace-nowrap">{part}</span>
                </Fragment>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              to="/builder"
              className="inline-flex min-h-11 items-center rounded-lg bg-accent px-5 text-sm font-semibold text-(--bg-code) hover:bg-code"
            >
              Choose every option
            </Link>
            <Link
              to="/docs/quick-start"
              className="text-sm font-medium text-code underline underline-offset-4 hover:decoration-2"
            >
              Read the quick start
            </Link>
          </div>
        </div>

        <div
          role="region"
          aria-label="Generated project"
          tabIndex={0}
          className="overflow-x-auto border-(--bg-code-border) py-6 max-lg:border-t lg:max-h-[46rem] lg:border-l lg:py-20 lg:pl-10"
        >
          <ArchitectureTree
            config={preset.config}
            depth={preset.config.projectType === "fullstack" ? 2 : 1}
          />
        </div>
      </div>
    </section>
  );
};
