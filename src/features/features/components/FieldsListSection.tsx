import React from "react";
import {
  Plus,
  Trash2,
  Edit2,
  Type,
  ListOrdered,
  Link2,
  FileImage,
  AlignLeft,
  AlertOctagon,
} from "lucide-react";
import type { FeatureField } from "../types";
import { DEFAULT_FEATURE_FIELDS } from "../command-builder";

interface FieldsListSectionProps {
  fields: FeatureField[];
  fieldErrors?: Record<number, string[]>;
  onAddField: () => void;
  onEditField: (field: FeatureField, index: number) => void;
  onRemoveField: (index: number) => void;
  onApplyPresetFields: (preset: FeatureField[]) => void;
}

export const FieldsListSection: React.FC<FieldsListSectionProps> = ({
  fields,
  fieldErrors,
  onAddField,
  onEditField,
  onRemoveField,
  onApplyPresetFields,
}) => {
  const renderFieldBadge = (field: FeatureField) => {
    switch (field.kind) {
      case "scalar":
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-surface-secondary px-2.5 py-1 font-mono text-xs text-text-secondary border border-border-subtle font-medium">
            <Type className="h-3 w-3 text-text-muted" />
            {field.type}
          </span>
        );
      case "enum":
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-surface-secondary px-2.5 py-1 font-mono text-xs text-text-secondary border border-border-subtle font-medium">
            <ListOrdered className="h-3 w-3 text-text-muted" />
            enum {field.enumName}
          </span>
        );
      case "relationship":
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-surface-secondary px-2.5 py-1 font-mono text-xs text-text-secondary border border-border-subtle font-medium">
            <Link2 className="h-3 w-3 text-text-muted" />
            {field.relationshipType} → {field.target}
          </span>
        );
      case "media":
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-surface-secondary px-2.5 py-1 font-mono text-xs text-text-secondary border border-border-subtle font-medium">
            <FileImage className="h-3 w-3 text-text-muted" />
            {field.mediaKind} ({field.cardinality})
          </span>
        );
      case "richText":
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-surface-secondary px-2.5 py-1 font-mono text-xs text-text-secondary border border-border-subtle font-medium">
            <AlignLeft className="h-3 w-3 text-text-muted" />
            richText (Tiptap)
          </span>
        );
    }
  };

  const renderFieldDetails = (field: FeatureField) => {
    const details: string[] = [];
    if (field.required) details.push("required");
    else details.push("nullable");

    if (field.kind === "scalar") {
      if (field.type === "string") {
        if (field.minLength) details.push(`min ${field.minLength}`);
        if (field.maxLength) details.push(`max ${field.maxLength}`);
      } else if (field.kind === "scalar" && field.minimum !== undefined) {
        details.push(`min ${field.minimum}`);
      }
    } else if (field.kind === "enum") {
      details.push(field.values.join(" | "));
    } else if (field.kind === "relationship") {
      if (field.display) details.push(`display: ${field.display}`);
      if (field.deleteBehavior) details.push(`delete: ${field.deleteBehavior}`);
    } else if (field.kind === "media") {
      if (field.maxSize) details.push(`${Math.round(field.maxSize / 1048576)}MB max`);
    }

    return details.join(" · ");
  };

  const handleLoadSampleCatalog = () => {
    onApplyPresetFields(DEFAULT_FEATURE_FIELDS.map((field) => ({ ...field })));
  };

  return (
    <div className="rounded-lg border border-border-subtle bg-surface p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border-subtle pb-3.5">
        <div>
          <h2 className="text-base">
            Fields ({fields.length})
          </h2>
          <p className="mt-0.5 text-xs text-text-muted">
            The properties of the entity. An Id is added for you.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {fields.length === 0 && (
            <button
              type="button"
              onClick={handleLoadSampleCatalog}
              className="rounded-lg border border-border-subtle bg-surface-secondary px-3 py-1.5 text-xs font-semibold text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors cursor-pointer"
            >
              <span>Use the product example</span>
            </button>
          )}

          <button
            type="button"
            onClick={onAddField}
            className="flex items-center gap-1.5 rounded-lg bg-accent-solid px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-accent-solid-hover transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Field</span>
          </button>
        </div>
      </div>

      <div className="mt-3">
        {fields.length === 0 ? (
          <div className="py-6">
            <p className="text-xs font-semibold text-text-secondary">No fields yet</p>
            <p className="mt-0.5 text-xs text-text-muted max-w-sm">
              Add the first one, or start from the product example.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border-subtle">
            {fields.map((field, index) => {
              const rowErrors = fieldErrors?.[index] ?? [];
              const hasError = rowErrors.length > 0;
              return (
                <div
                  key={`${field.name}-${index}`}
                  className={`group py-3 px-3 -mx-3 rounded-lg transition-colors ${
                    hasError
                      ? "bg-danger/5 border border-danger/30 my-1"
                      : "hover:bg-surface-secondary/70"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-mono text-xs font-semibold text-text-primary">
                        {field.name}
                      </span>
                      {renderFieldBadge(field)}
                      <span className="text-xs text-text-muted ">
                        {renderFieldDetails(field)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 opacity-90 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => onEditField(field, index)}
                        className="rounded-lg p-1.5 text-text-muted hover:bg-surface-hover hover:text-text-primary transition-colors cursor-pointer"
                        aria-label={`Edit ${field.name}`}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveField(index)}
                        className="rounded-lg p-1.5 text-text-muted hover:bg-danger/10 hover:text-danger transition-colors cursor-pointer"
                        aria-label={`Remove ${field.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  {hasError && (
                    <ul className="mt-2 space-y-1 text-xs text-danger">
                      {rowErrors.map((err, errIdx) => (
                        <li key={errIdx} className="flex items-center gap-1.5">
                          <AlertOctagon className="h-3 w-3 shrink-0" />
                          <span>{err}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
