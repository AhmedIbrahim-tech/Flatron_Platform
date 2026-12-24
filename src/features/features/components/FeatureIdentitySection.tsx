import React, { useId } from "react";
import { AlertOctagon, Globe, ShieldCheck, Workflow } from "lucide-react";
import type {
  FeatureLabels,
  FeatureMode,
  FeatureOperations,
  FeatureSurface,
  FeatureCrudType,
  FeatureDefinition,
} from "../types";
import type { FeatureValidationResult } from "../command-builder";

const LAYERS: { mode: FeatureMode; label: string; description: string }[] = [
  { mode: "fullstack", label: "Full Stack", description: "API + UI Views" },
  { mode: "backend", label: "Backend Only", description: "API & Database" },
  { mode: "frontend", label: "Frontend Only", description: "Client Views" },
];

const OPERATIONS: {
  key: keyof FeatureOperations;
  label: string;
  writes: boolean;
}[] = [
  { key: "search", label: "Search", writes: false },
  { key: "pagination", label: "Pagination", writes: false },
  { key: "create", label: "Create", writes: true },
  { key: "update", label: "Update", writes: true },
  { key: "delete", label: "Delete", writes: true },
  { key: "restore", label: "Restore", writes: true },
];

const LABELS: {
  key: keyof FeatureLabels;
  label: string;
  placeholder: string;
  lang: "en" | "ar";
}[] = [
  { key: "enSingular", label: "English, singular", placeholder: "e.g. Product", lang: "en" },
  { key: "enPlural", label: "English, plural", placeholder: "e.g. Products", lang: "en" },
  { key: "arSingular", label: "Arabic, singular", placeholder: "منتج", lang: "ar" },
  { key: "arPlural", label: "Arabic, plural", placeholder: "المنتجات", lang: "ar" },
];

interface FeatureIdentitySectionProps {
  feature: FeatureDefinition;
  validation?: FeatureValidationResult;
  onChange: (updated: Partial<FeatureDefinition>) => void;
}

export const FeatureIdentitySection: React.FC<FeatureIdentitySectionProps> = ({
  feature,
  validation,
  onChange,
}) => {
  const nameError = validation?.nameError;
  const pluralError = validation?.pluralError;
  const id = useId();
  const isReadOnly = feature.featureType === "readonly";

  const setOperation = (key: keyof FeatureOperations, enabled: boolean) =>
    onChange({ operations: { ...feature.operations, [key]: enabled } });
  const setLabel = (key: keyof FeatureLabels, value: string) =>
    onChange({ labels: { ...feature.labels, [key]: value } });

  return (
    <div className="rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6 shadow-xs">
      <div className="flex items-center gap-3 border-b border-border-subtle pb-3.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/10 text-accent border border-accent/25 shadow-xs">
          <Workflow className="h-4 w-4" />
        </span>
        <div>
          <h2 className="font-heading text-sm font-bold text-text-primary">
            Feature Setup &amp; Architecture
          </h2>
          <p className="text-xs text-text-muted">
            Set entity model name, scaffolding scope, and cross-cutting hooks.
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {/* Name and Plural */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-name`} className="text-xs font-semibold text-text-secondary">
              Entity Name (PascalCase) <span className="text-danger">*</span>
            </label>
            <input
              id={`${id}-name`}
              type="text"
              spellCheck={false}
              autoComplete="off"
              value={feature.name}
              onChange={(e) => onChange({ name: e.target.value })}
              placeholder="e.g. Product, Order"
              aria-invalid={Boolean(nameError)}
              aria-describedby={`${id}-name-hint`}
              className={`mt-1.5 w-full rounded-lg border bg-surface-secondary px-3.5 py-2 font-mono text-xs text-text-primary placeholder:text-text-muted focus:ring-2 focus:bg-surface transition-all ${
                nameError
                  ? "border-danger focus:border-danger focus:ring-danger/30"
                  : "border-border-subtle focus:border-accent focus:ring-accent/30"
              }`}
            />
            {nameError ? (
              <p id={`${id}-name-hint`} role="alert" className="mt-1.5 flex items-center gap-1 text-[11px] text-danger">
                <AlertOctagon className="h-3 w-3 shrink-0" />
                <span>{nameError}</span>
              </p>
            ) : (
              <p id={`${id}-name-hint`} className="mt-1.5 text-[11px] text-text-muted">
                Used for C# domain model, repository, and TypeScript interfaces.
              </p>
            )}
          </div>

          <div>
            <label htmlFor={`${id}-plural`} className="text-xs font-semibold text-text-secondary">
              Plural Name (optional)
            </label>
            <input
              id={`${id}-plural`}
              type="text"
              spellCheck={false}
              autoComplete="off"
              value={feature.plural || ""}
              onChange={(e) => onChange({ plural: e.target.value })}
              placeholder={feature.name ? `${feature.name}s` : "e.g. Products"}
              aria-invalid={Boolean(pluralError)}
              aria-describedby={`${id}-plural-hint`}
              className={`mt-1.5 w-full rounded-lg border bg-surface-secondary px-3.5 py-2 font-mono text-xs text-text-primary placeholder:text-text-muted focus:ring-2 focus:bg-surface transition-all ${
                pluralError
                  ? "border-danger focus:border-danger focus:ring-danger/30"
                  : "border-border-subtle focus:border-accent focus:ring-accent/30"
              }`}
            />
            {pluralError ? (
              <p id={`${id}-plural-hint`} role="alert" className="mt-1.5 flex items-center gap-1 text-[11px] text-danger">
                <AlertOctagon className="h-3 w-3 shrink-0" />
                <span>{pluralError}</span>
              </p>
            ) : (
              <p id={`${id}-plural-hint`} className="mt-1.5 text-[11px] text-text-muted">
                Used in API endpoints, route segments, and database tables.
              </p>
            )}
          </div>
        </div>

        {/* Target Layer */}
        <fieldset>
          <legend className="text-xs font-semibold text-text-secondary">
            Scaffolding Layer
          </legend>
          <div className="mt-1.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {LAYERS.map((layer) => (
              <label
                key={layer.mode}
                className={`flex cursor-pointer flex-col rounded-xl border p-3 text-left transition-all has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent ${
                  feature.mode === layer.mode
                    ? "border-accent/80 bg-accent-subtle text-text-primary shadow-xs ring-1 ring-accent/30"
                    : "border-border-subtle bg-surface-secondary text-text-secondary hover:border-border-hover hover:bg-surface-hover hover:text-text-primary"
                }`}
              >
                <input
                  type="radio"
                  name={`${id}-layer`}
                  value={layer.mode}
                  checked={feature.mode === layer.mode}
                  onChange={() => onChange({ mode: layer.mode })}
                  className="sr-only"
                />
                <span className="font-heading text-xs font-bold text-text-primary">
                  {layer.label}
                </span>
                <span className="mt-0.5 font-mono text-[10px] text-text-muted">
                  {layer.description}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Surface & Type */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-surface`} className="text-xs font-semibold text-text-secondary">
              Frontend Surface
            </label>
            <select
              id={`${id}-surface`}
              disabled={feature.mode === "backend"}
              value={feature.surface}
              onChange={(e) => onChange({ surface: e.target.value as FeatureSurface })}
              className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface-secondary px-3.5 py-2 text-xs text-text-primary focus:border-accent focus:ring-2 focus:ring-accent/30 transition-all disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="dashboard">Dashboard shell (--surface dashboard)</option>
              <option value="public">Public site (--surface public)</option>
              <option value="both">Both surfaces (--surface both)</option>
            </select>
          </div>

          <div>
            <label htmlFor={`${id}-type`} className="text-xs font-semibold text-text-secondary">
              Operations Template
            </label>
            <select
              id={`${id}-type`}
              value={feature.featureType}
              onChange={(e) => onChange({ featureType: e.target.value as FeatureCrudType })}
              className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface-secondary px-3.5 py-2 text-xs text-text-primary focus:border-accent focus:ring-2 focus:ring-accent/30 transition-all"
            >
              <option value="crud">Full CRUD (Create, Read, Update, Delete)</option>
              <option value="readonly">Read-Only (List &amp; Details)</option>
            </select>
          </div>
        </div>

        <fieldset className="border-t border-border-subtle pt-4">
          <legend className="sr-only">Included operations</legend>
          <span aria-hidden="true" className="text-xs font-semibold text-text-secondary">
            Included Operations
          </span>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
            {OPERATIONS.map(({ key, label, writes }) => {
              const unavailable = writes && isReadOnly;
              return (
                <label
                  key={key}
                  className={`flex items-center gap-2 text-xs ${
                    unavailable
                      ? "cursor-not-allowed text-text-muted"
                      : "cursor-pointer text-text-primary"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={!unavailable && feature.operations?.[key] !== false}
                    disabled={unavailable}
                    onChange={(e) => setOperation(key, e.target.checked)}
                    className="h-4 w-4 accent-accent"
                  />
                  {label}
                </label>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-text-muted">
            {isReadOnly
              ? "Read-only features always list records and show their details."
              : "Listing records and showing their details are always included."}
          </p>
        </fieldset>

        <fieldset className="border-t border-border-subtle pt-4">
          <legend className="sr-only">Display labels</legend>
          <span aria-hidden="true" className="text-xs font-semibold text-text-secondary">
            Display Labels (optional)
          </span>
          <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {LABELS.map(({ key, label, placeholder, lang }) => {
              const error = validation?.labelErrors[key];
              return (
                <div key={key}>
                  <label htmlFor={`${id}-${key}`} className="text-[11px] text-text-secondary">
                    {label}
                  </label>
                  <input
                    id={`${id}-${key}`}
                    type="text"
                    lang={lang}
                    dir={lang === "ar" ? "rtl" : "ltr"}
                    value={feature.labels?.[key] ?? ""}
                    onChange={(e) => setLabel(key, e.target.value)}
                    placeholder={placeholder}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${id}-${key}-error` : undefined}
                    className={`mt-1 w-full rounded-lg border bg-surface-secondary px-3.5 py-2 text-xs text-text-primary placeholder:text-text-muted transition-all ${
                      error ? "border-danger" : "border-border-subtle focus:border-accent"
                    }`}
                  />
                  {error && (
                    <p id={`${id}-${key}-error`} role="alert" className="mt-1 text-[11px] text-danger">
                      {error}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="border-t border-border-subtle pt-4">
          <legend className="sr-only">Command options</legend>
          <span aria-hidden="true" className="text-xs font-semibold text-text-secondary">
            Command Options
          </span>
          <div className="mt-2 space-y-2">
            <label
              className={`flex items-start gap-2 text-xs ${
                feature.mode === "frontend"
                  ? "cursor-not-allowed text-text-muted"
                  : "cursor-pointer text-text-primary"
              }`}
            >
              <input
                type="checkbox"
                checked={feature.mode !== "frontend" && Boolean(feature.migration)}
                disabled={feature.mode === "frontend"}
                onChange={(e) => onChange({ migration: e.target.checked })}
                className="mt-0.5 h-4 w-4 accent-accent"
              />
              <span>
                Create the EF Core migration{" "}
                <span className="font-mono text-[11px] text-text-muted">--migration</span>
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-2 text-xs text-text-primary">
              <input
                type="checkbox"
                checked={Boolean(feature.dryRun)}
                onChange={(e) => onChange({ dryRun: e.target.checked })}
                className="mt-0.5 h-4 w-4 accent-accent"
              />
              <span>
                Preview the files without writing them{" "}
                <span className="font-mono text-[11px] text-text-muted">--dry-run</span>
              </span>
            </label>
          </div>
        </fieldset>

        {/* Module Flags Integration */}
        <div role="group" aria-label="Module hooks" className="border-t border-border-subtle pt-4">
          <span className="text-xs font-semibold text-text-secondary">
            Cross-Cutting Module Hooks
          </span>
          <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex items-start gap-3 rounded-xl border border-border-subtle bg-surface-secondary p-3 text-xs text-text-secondary cursor-pointer hover:border-border-hover hover:bg-surface-hover transition-all">
              <input
                type="checkbox"
                checked={feature.permissions}
                onChange={(e) => onChange({ permissions: e.target.checked })}
                className="mt-0.5 h-4 w-4 rounded border-border-main text-accent focus:ring-accent/30 accent-accent"
              />
              <div>
                <div className="font-bold text-text-primary flex items-center gap-1.5 font-heading">
                  <ShieldCheck className="h-4 w-4 text-success" />
                  <span>Register Permissions</span>
                </div>
                <div className="text-[11px] text-text-muted mt-0.5">
                  Protects the generated endpoints. Needs the Permissions module.
                </div>
              </div>
            </label>

            <label className="flex items-start gap-3 rounded-xl border border-border-subtle bg-surface-secondary p-3 text-xs text-text-secondary cursor-pointer hover:border-border-hover hover:bg-surface-hover transition-all">
              <input
                type="checkbox"
                checked={feature.localize}
                onChange={(e) => onChange({ localize: e.target.checked })}
                className="mt-0.5 h-4 w-4 rounded border-border-main text-accent focus:ring-accent/30 accent-accent"
              />
              <div>
                <div className="font-bold text-text-primary flex items-center gap-1.5 font-heading">
                  <Globe className="h-4 w-4 text-info" />
                  <span>Localization Support</span>
                </div>
                <div className="text-[11px] text-text-muted mt-0.5">
                  Scaffolds i18n translation resource keys and localized UI views.
                </div>
              </div>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
