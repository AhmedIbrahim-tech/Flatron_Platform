import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy, ArrowRight, Sparkles } from "lucide-react";
import { BuilderTabs } from "@/features/stack-builder/components/ui/BuilderTabs";
import { useCopy } from "@/shared/hooks/useCopy";
import { GeneratedProjectPreview } from "./GeneratedProjectPreview";

type CliTab = "npx" | "npm" | "pnpm";

interface CliOption {
  id: CliTab;
  label: string;
  command: string;
}

const CLI_OPTIONS: CliOption[] = [
  {
    id: "npx",
    label: "npx (instant)",
    command: "npx flatron nexus-app",
  },
  {
    id: "npm",
    label: "npm global",
    command: "npm install -g flatron\nflatron nexus-app",
  },
  {
    id: "pnpm",
    label: "pnpm dlx",
    command: "pnpm dlx flatron nexus-app",
  },
];

export const Hero: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CliTab>("npx");
  const { copied, copy } = useCopy("Command copied to clipboard");

  const currentOption =
    CLI_OPTIONS.find((opt) => opt.id === activeTab) || CLI_OPTIONS[0];

  return (
    <section className="relative border-b border-border-subtle bg-page py-10 sm:py-16 lg:py-20 overflow-hidden">
      {/* Subtle background ambient mesh */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-accent/5 via-transparent to-transparent opacity-60" />

      <div className="app-container">
        {/* Two-Column Grid: Left Positioning & CTA / Right Generated Output */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* LEFT: Product Positioning, Command & CTAs */}
          <div className="lg:col-span-6 space-y-6 animate-fade-in-up">
            {/* Category tag */}
            <div className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-3 py-1 text-xs font-mono font-medium text-text-secondary shadow-xs">
              <span className="flex h-2 w-2 rounded-full bg-accent animate-pulse" />
              <span>CLI & Visual Scaffolding Toolchain</span>
              <span className="text-border-main">·</span>
              <span className="text-info font-semibold">.NET 10 &amp; SPA</span>
            </div>

            {/* Editorial Headline */}
            <h1 className="font-heading text-3xl font-bold tracking-tight text-text-primary sm:text-5xl lg:text-[3.25rem] sm:leading-[1.12]">
              Scaffold production-ready <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-accent via-accent-hover to-info bg-clip-text text-transparent">
                .NET applications
              </span>
            </h1>

            {/* Subtitle */}
            <p className="max-w-xl text-sm sm:text-base text-text-secondary leading-relaxed font-sans">
              Generate enterprise clean architecture solutions, CQRS features, and ready-made business modules from your terminal or interactive builder.
            </p>

            {/* Interactive Terminal Command Box */}
            <div className="max-w-lg">
              <div className="rounded-xl border border-border-subtle bg-surface shadow-card overflow-hidden">
                <BuilderTabs
                  label="Installation method"
                  idPrefix="install-command"
                  tabs={CLI_OPTIONS}
                  active={activeTab}
                  onChange={setActiveTab}
                  trailing={
                    <button
                      onClick={() => copy(currentOption.command)}
                      type="button"
                      aria-label="Copy command"
                      className="flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs text-text-secondary transition-all hover:bg-surface hover:text-text-primary"
                    >
                      {copied ? (
                        <Check
                          aria-hidden="true"
                          className="h-3.5 w-3.5 text-success"
                        />
                      ) : (
                        <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                      )}
                      <span>{copied ? "Copied" : "Copy"}</span>
                    </button>
                  }
                />

                <div
                  id="install-command-panel"
                  role="tabpanel"
                  aria-labelledby={`install-command-tab-${activeTab}`}
                  tabIndex={0}
                  className="min-h-[4.5rem] overflow-x-auto px-4 py-3.5 font-mono text-xs code-surface sm:text-sm"
                >
                  {currentOption.command.split("\n").map((line) => (
                    <div key={line} className="whitespace-nowrap text-slate-200">
                      <span
                        aria-hidden="true"
                        className="mr-3 select-none font-bold text-accent"
                      >
                        $
                      </span>
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Action CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/builder"
                className="flex items-center gap-2 rounded-xl bg-accent-solid px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-accent-solid-hover transition-all active:scale-[0.985] font-heading cursor-pointer"
              >
                <span>Configure in Stack Builder</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/why-flatron"
                className="flex items-center gap-2 rounded-xl border border-border-subtle bg-surface px-4 py-2.5 text-xs font-medium text-text-secondary hover:bg-surface-secondary hover:text-text-primary transition-all font-heading cursor-pointer shadow-xs"
              >
                <Sparkles className="h-3.5 w-3.5 text-info" />
                <span>Explore Workflow</span>
              </Link>
            </div>

            {/* SWA-Inspired Stat Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-4 border-t border-border-subtle">
              <div className="rounded-xl border border-border-subtle bg-surface p-3 shadow-xs">
                <div className="text-lg font-bold font-heading text-text-primary">.NET 10</div>
                <div className="text-[11px] text-text-muted font-sans mt-0.5">Clean Architecture</div>
              </div>
              <div className="rounded-xl border border-border-subtle bg-surface p-3 shadow-xs">
                <div className="text-lg font-bold font-heading text-text-primary">8 Modules</div>
                <div className="text-[11px] text-text-muted font-sans mt-0.5">Pre-wired features</div>
              </div>
              <div className="rounded-xl border border-border-subtle bg-surface p-3 shadow-xs">
                <div className="text-lg font-bold font-heading text-text-primary">React &amp; Angular</div>
                <div className="text-[11px] text-text-muted font-sans mt-0.5">Type-safe clients</div>
              </div>
              <div className="rounded-xl border border-border-subtle bg-surface p-3 shadow-xs">
                <div className="text-lg font-bold font-heading text-text-primary">Zero Lock-in</div>
                <div className="text-[11px] text-text-muted font-sans mt-0.5">Native C# &amp; TS code</div>
              </div>
            </div>
          </div>

          {/* RIGHT: Live Generated Project Preview */}
          <div className="lg:col-span-6 w-full">
            <GeneratedProjectPreview />
          </div>
        </div>
      </div>
    </section>
  );
};
