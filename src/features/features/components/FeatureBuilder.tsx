import React, { useState, useMemo } from "react";
import { useStackBuilderStore } from "@/features/stack-builder/store/stackBuilderStore";
import type { FeatureDefinition, FeatureField } from "../types";
import { DEFAULT_FEATURE, validateFeatureDefinition } from "../command-builder";
import { FeatureIdentitySection } from "./FeatureIdentitySection";
import { FieldsListSection } from "./FieldsListSection";
import { FieldEditorModal } from "./FieldEditorModal";
import { FeatureReviewPanel } from "./FeatureReviewPanel";
import { PackagePlus } from "lucide-react";

export const FeatureBuilder: React.FC = () => {
  const [feature, setFeature] = useState<FeatureDefinition>(DEFAULT_FEATURE);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFieldIndex, setEditingFieldIndex] = useState<number | null>(null);

  // The feature is added to the stack configured in the Stack Builder.
  const projectHasAuth = useStackBuilderStore(
    ({ config }) => config.projectType !== "frontend" && config.backend.auth !== "None",
  );
  const validation = useMemo(
    () => validateFeatureDefinition(feature, { projectHasAuth }),
    [feature, projectHasAuth],
  );

  const handleUpdateIdentity = (updated: Partial<FeatureDefinition>) => {
    setFeature((prev) => ({ ...prev, ...updated }));
  };

  const handleOpenAddField = () => {
    setEditingFieldIndex(null);
    setIsModalOpen(true);
  };

  const handleOpenEditField = (_field: FeatureField, index: number) => {
    setEditingFieldIndex(index);
    setIsModalOpen(true);
  };

  const handleSaveField = (savedField: FeatureField) => {
    setFeature((prev) => {
      const nextFields = [...prev.fields];
      if (editingFieldIndex !== null && editingFieldIndex >= 0) {
        nextFields[editingFieldIndex] = savedField;
      } else {
        nextFields.push(savedField);
      }
      return { ...prev, fields: nextFields };
    });
    setIsModalOpen(false);
    setEditingFieldIndex(null);
  };

  const handleRemoveField = (index: number) => {
    setFeature((prev) => ({
      ...prev,
      fields: prev.fields.filter((_, i) => i !== index),
    }));
  };

  const handleApplyPresetFields = (presetFields: FeatureField[]) => {
    setFeature((prev) => ({
      ...prev,
      fields: presetFields,
    }));
  };

  return (
    <div className="w-full space-y-6">
      {/* Page Header */}
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-3 py-1 font-mono text-xs font-medium text-text-secondary shadow-xs mb-2">
          <PackagePlus className="h-3.5 w-3.5 text-accent" />
          <span>Domain Scaffolding</span>
        </div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Business Feature Builder
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-text-secondary leading-relaxed font-sans">
          Design domain models, attributes, validation rules, relationships, enums, and media attachments with synchronized C# CQRS and TypeScript UI view generation.
        </p>
      </div>

      {/* Main 2-Column Grid (66% editor / 34% review) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left: Designer */}
        <div className="space-y-5 lg:col-span-8">
          <FeatureIdentitySection
            feature={feature}
            validation={validation}
            onChange={handleUpdateIdentity}
          />
          <FieldsListSection
            fields={feature.fields}
            fieldErrors={validation.fieldErrors}
            onAddField={handleOpenAddField}
            onEditField={handleOpenEditField}
            onRemoveField={handleRemoveField}
            onApplyPresetFields={handleApplyPresetFields}
          />
        </div>

        {/* Right: Inspector & CLI Command Preview */}
        <div className="lg:sticky lg:top-20 lg:col-span-4">
          <FeatureReviewPanel feature={feature} validation={validation} />
        </div>
      </div>

      {/* Field Editor Modal */}
      {isModalOpen && (
        <FieldEditorModal
          initialField={
            editingFieldIndex !== null ? feature.fields[editingFieldIndex] : undefined
          }
          existingFields={feature.fields}
          editingIndex={editingFieldIndex}
          onSave={handleSaveField}
          onClose={() => {
            setIsModalOpen(false);
            setEditingFieldIndex(null);
          }}
        />
      )}
    </div>
  );
};
