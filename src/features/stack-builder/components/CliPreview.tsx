import { Terminal, Info } from "lucide-react";
import { CodeBlock } from "@/shared/components/ui/CodeBlock";
import { buildCliCommand } from "../capabilities";
import type { StackConfiguration } from "../types";

/** Only rendered for a valid stack: an invalid one has no command to run. */
export function CliPreview({ config }: { config: StackConfiguration }) {
  return (
    <div className="space-y-3.5 bg-surface p-4">
      <p className="flex items-center gap-1.5 font-mono text-[11px] text-text-muted">
        <Terminal className="h-3.5 w-3.5 text-accent" />
        Run this command to create the project:
      </p>

      <CodeBlock
        code={buildCliCommand(config)}
        language="bash"
        filename="terminal"
        wrap
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-surface-secondary p-3 text-xs text-text-secondary">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-info" />
        <p className="leading-relaxed">
          It runs without prompts and works in Bash, PowerShell and Command
          Prompt.
        </p>
      </div>
    </div>
  );
}
