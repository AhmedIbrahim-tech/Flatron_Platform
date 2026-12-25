import React, { useId } from "react";
import { AlertOctagon } from "lucide-react";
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
  { mode: "fullstack", label: "Full stack", description: "API and pages" },
  { mode: "backend", label: "Backend only", description: "API and database" },
  { mode: "frontend", label: "Frontend only", description: "Pages in the client" },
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
    <div className="rounded-lg border border-border-subtle bg-surface p-5">
      <div className="flex items-center gap-3 border-b border-border-subtle pb-3.5">
        <div>
          <h2 className="text-base">
            Entity
          </h2>
          <p className="text-xs text-text-muted">
            Its name, who sees it and what they can do.
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-name`} className="text-sm font-medium text-text-primary">
              Name <span className="text-danger">*</span>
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
              className={`mt-1.5 w-full rounded-lg border bg-surface px-3.5 py-2 text-sm text-text-primary placeholder:text-text-muted focus:ring-2 focus:bg-surface transition-colors ${
                nameError
                  ? "border-danger focus:border-danger focus:ring-danger/30"
                  : "border-border-hover focus:border-accent focus:ring-accent/30"
              }`}
            />
            {nameError ? (
              <p id={`${id}-name-hint`} role="alert" className="mt-1.5 flex items-center gap-1 text-xs text-danger">
                <AlertOctagon className="h-3 w-3 shrink-0" />
                <span>{nameError}</span>
              </p>
            ) : (
              <p id={`${id}-name-hint`} className="mt-1.5 text-xs text-text-muted">
                In PascalCase. This becomes the C# class and the TypeScript type.
              </p>
            )}
          </div>

          <div>
            <label htmlFor={`${id}-plural`} className="text-sm font-medium text-text-primary">
              Plural (optional)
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
              className={`mt-1.5 w-full rounded-lg border bg-surface px-3.5 py-2 text-sm text-text-primary placeholder:text-text-muted focus:ring-2 focus:bg-surface transition-colors ${
                pluralError
                  ? "border-danger focus:border-danger focus:ring-danger/30"
                  : "border-border-hover focus:border-accent focus:ring-accent/30"
              }`}
            />
            {pluralError ? (
              <p id={`${id}-plural-hint`} role="alert" className="mt-1.5 flex items-center gap-1 text-xs text-danger">
                <AlertOctagon className="h-3 w-3 shrink-0" />
                <span>{pluralError}</span>
              </p>
            ) : (
              <p id={`${id}-plural-hint`} className="mt-1.5 text-xs text-text-muted">
                Used in the address, the endpoints and the table name.
              </p>
            )}
          </div>
        </div>

        <fieldset>
          <legend className="text-sm font-medium text-text-primary">
            What to generate
          </legend>
          <div className="mt-1.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {LAYERS.map((layer) => (
              <label
                key={layer.mode}
                className={`flex cursor-pointer flex-col rounded-lg border p-3 text-left transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent ${
                  feature.mode === layer.mode
                    ? "border-accent bg-accent-subtle text-text-primary"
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
                <span className="text-xs font-semibold text-text-primary">
                  {layer.label}
                </span>
                <span className="mt-0.5 text-xs text-text-muted">
                  {layer.description}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-surface`} className="text-sm font-medium text-text-primary">
              Surface
            </label>
            <select
              id={`${id}-surface`}
              value={feature.surface}
              onChange={(e) => onChange({ surface: e.target.value as FeatureSurface })}
              className="mt-1.5 w-full rounded-lg border border-border-hover bg-surface px-3.5 py-2 text-sm text-text-primary focus:border-accent focus:ring-2 focus:ring-accent/30 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="dashboard">Dashboard, for signed-in people</option>
              <option value="public">Public, visitors can read</option>
              <option value="both">Dashboard and public</option>
            </select>
          </div>

          <div>
            <label htmlFor={`${id}-type`} className="text-sm font-medium text-text-primary">
              Operations
            </label>
            <select
              id={`${id}-type`}
              value={feature.featureType}
              onChange={(e) => onChange({ featureType: e.target.value as FeatureCrudType })}
              className="mt-1.5 w-full rounded-lg border border-border-hover bg-surface px-3.5 py-2 text-sm text-text-primary focus:border-accent focus:ring-2 focus:ring-accent/30 transition-colors"
            >
              <option value="crud">Full CRUD (Create, Read, Update, Delete)</option>
              <option value="readonly">Read-Only (List &amp; Details)</option>
            </select>
          </div>
        </div>

        <fieldset className="border-t border-border-subtle pt-4">
          <legend className="sr-only">Included operations</legend>
          <span aria-hidden="true" className="text-sm font-medium text-text-primary">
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
          <p className="mt-2 text-xs text-text-muted">
            {isReadOnly
              ? "Read-only features always list records and show their details."
              : "Listing records and showing their details are always included."}
          </p>
        </fieldset>

        <fieldset className="border-t border-border-subtle pt-4">
          <legend className="sr-only">Display labels</legend>
          <span aria-hidden="true" className="text-sm font-medium text-text-primary">
            Display names (optional)
          </span>
          <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {LABELS.map(({ key, label, placeholder, lang }) => {
              const error = validation?.labelErrors[key];
              return (
                <div key={key}>
                  <label htmlFor={`${id}-${key}`} className="text-xs text-text-secondary">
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
                    className={`mt-1 w-full rounded-lg border bg-surface px-3.5 py-2 text-sm text-text-primary placeholder:text-text-muted transition-colors ${
                      error ? "border-danger" : "border-border-hover focus:border-accent"
                    }`}
                  />
                  {error && (
                    <p id={`${id}-${key}-error`} role="alert" className="mt-1 text-xs text-danger">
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
          <span aria-hidden="true" className="text-sm font-medium text-text-primary">
            Command options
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
                <span className="text-xs text-text-muted">--migration</span>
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
                <span className="text-xs text-text-muted">--dry-run</span>
              </span>
            </label>
          </div>
        </fieldset>

        <div role="group" aria-label="Module hooks" className="border-t border-border-subtle pt-4">
          <span className="text-sm font-medium text-text-primary">
            Permissions
          </span>
          <div className="mt-2.5">
            <label className="flex items-start gap-2 text-sm text-text-secondary cursor-pointer hover:border-border-hover hover:bg-surface-hover transition-colors">
              <input
                type="checkbox"
                checked={feature.permissions}
                onChange={(e) => onChange({ permissions: e.target.checked })}
                className="mt-0.5 h-4 w-4 rounded border-border-main text-accent focus:ring-accent/30 accent-accent"
              />
              <div>
                <div className="font-medium text-text-primary">Register permissions</div>
                <div className="text-xs text-text-muted mt-0.5">
                  Protects the generated endpoints. Needs the Permissions module.
                </div>
              </div>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
