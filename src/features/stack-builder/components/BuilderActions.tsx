import React from "react";
import { Copy, Check, Download, ArrowRight } from "lucide-react";
import { useCopy } from "@/shared/hooks/useCopy";
import { buildCliCommand } from "../capabilities";
import { downloadManifest } from "../download-manifest";
import type { StackConfiguration, ValidationResult } from "../types";

interface BuilderActionsProps {
  config: StackConfiguration;
  validation: ValidationResult;
}

export const BuilderActions: React.FC<BuilderActionsProps> = ({
  config,
  validation,
}) => {
  const { copied, copy } = useCopy("CLI command copied to clipboard");

  return (
    <div className="rounded-lg border border-border-subtle bg-surface p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-text-primary">
            <span>{config.projectName || "nexus-app"}</span>
            <span className="text-border-main mx-2">·</span>
            <span className="capitalize text-text-secondary text-xs font-normal">{config.projectType}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => copy(buildCliCommand(config))}
            disabled={!validation.isValid}
            className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors duration-150 cursor-pointer ${
              validation.isValid
                ? "bg-accent-solid text-white hover:bg-accent-solid-hover"
                : "bg-surface-secondary text-text-muted cursor-not-allowed border border-border-subtle"
            }`}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-white" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy CLI Command</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => downloadManifest(config)}
            disabled={!validation.isValid}
            title="Download .fullstack-app.json manifest"
            className="flex items-center justify-center gap-1.5 rounded-lg border border-border-subtle bg-surface-secondary px-3.5 py-2 text-xs font-semibold text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download className="h-4 w-4" />
            <span>Manifest</span>
          </button>
        </div>
      </div>
    </div>
  );
};
