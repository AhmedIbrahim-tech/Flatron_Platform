import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Database } from "lucide-react";
import { CodeBlock } from "@/shared/components/ui/CodeBlock";
import { buildManifest } from "@/features/stack-builder/capabilities";
import { useStackBuilderStore } from "@/features/stack-builder/store/stackBuilderStore";
import {
  isModuleInstalled,
  validateModuleCompatibility,
} from "../module-compatibility";
import { getModuleRequirements } from "../module-requirements";
import { CLI_MODULES } from "../modules-data";
import type { ModuleDefinition } from "../types";

const PACKAGE_GROUPS = [
  { key: "backend", label: "NuGet" },
  { key: "react", label: "npm (React)" },
  { key: "angular", label: "npm (Angular)" },
] as const;

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-text-muted">
      {title}
    </h3>
    <div className="mt-2 text-xs leading-relaxed text-text-secondary">
      {children}
    </div>
  </section>
);

export const ModuleDetailsPanel = ({ module }: { module: ModuleDefinition }) => {
  const config = useStackBuilderStore((state) => state.config);
  const manifest = buildManifest(config);
  const compatibility = validateModuleCompatibility(module.id, manifest);
  const installed = isModuleInstalled(manifest, module.id);
  const packageGroups = PACKAGE_GROUPS.filter(
    ({ key }) => module.packages?.[key]?.length,
  );

  return (
    <aside
      aria-label={`${module.name} details`}
      className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-5 shadow-card sm:p-6"
    >
      <div className="border-b border-border-subtle pb-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold text-accent">
            {module.id}
          </span>
          <span className="rounded-md border border-info/20 bg-info/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-info">
            {module.category}
          </span>
        </div>
        <h2 className="mt-2 font-heading text-lg font-bold tracking-tight text-text-primary">
          {module.name}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
          {module.summary}
        </p>
      </div>

      {!compatibility.compatible ? (
        <div className="rounded-xl border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
          <p className="flex items-center gap-1.5 font-heading font-bold">
            <AlertTriangle aria-hidden="true" className="h-4 w-4 shrink-0" />
            Not available for the current stack
          </p>
          <p className="mt-1 leading-relaxed">{compatibility.reason}</p>
        </div>
      ) : (
        <p className="flex items-center gap-2 rounded-xl border border-border-subtle bg-surface-secondary/70 p-2.5 text-xs text-text-secondary">
          <CheckCircle2
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-success"
          />
          {installed
            ? "Included when you create the current stack"
            : "Compatible with the current stack"}
        </p>
      )}

      <CodeBlock
        code={`npx flatron create module ${module.id}`}
        filename="Install command"
      />

      <Section title="Requirements">
        <ul className="list-disc space-y-1 pl-4">
          {getModuleRequirements(module).map((requirement) => (
            <li key={requirement}>{requirement}</li>
          ))}
          {module.requires.map((id) => (
            <li key={id}>
              {CLI_MODULES[id].name} module (
              <code className="font-mono text-accent">{id}</code>), installed
              first if missing
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Included capabilities">
        <ul className="list-disc space-y-1.5 pl-4 marker:text-accent">
          {module.includes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>

      {packageGroups.length > 0 && (
        <Section title="Packages added">
          <dl className="space-y-2">
            {packageGroups.map(({ key, label }) => (
              <div key={key}>
                <dt className="font-semibold text-text-primary">{label}</dt>
                {module.packages?.[key]?.map((name) => (
                  <dd key={name} className="break-all font-mono text-[11px]">
                    {name}
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        </Section>
      )}

      <p className="flex items-start gap-2 border-t border-border-subtle pt-4 text-xs leading-relaxed text-text-secondary">
        <Database
          aria-hidden="true"
          className={`mt-0.5 h-4 w-4 shrink-0 ${module.changesDatabase ? "text-warning" : "text-text-muted"}`}
        />
        <span>
          {module.changesDatabase ? (
            <>
              Changes the database schema. Add{" "}
              <code className="whitespace-nowrap font-mono text-accent">
                --migration
              </code>{" "}
              to create the EF Core migration, then apply it yourself.
            </>
          ) : (
            "Does not change the database."
          )}
        </span>
      </p>
    </aside>
  );
};
