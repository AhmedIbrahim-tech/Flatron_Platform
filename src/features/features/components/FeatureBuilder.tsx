import React, { useState, useMemo } from "react";
import { useStackBuilderStore } from "@/features/stack-builder/store/stackBuilderStore";
import type { FeatureDefinition, FeatureField } from "../types";
import { DEFAULT_FEATURE, validateFeatureDefinition } from "../command-builder";
import { FeatureIdentitySection } from "./FeatureIdentitySection";
import { FieldsListSection } from "./FieldsListSection";
import { FieldEditorModal } from "./FieldEditorModal";
import { FeatureReviewPanel } from "./FeatureReviewPanel";
import { Link } from "react-router-dom";
import { PageIntro } from "@/shared/components/ui/PageIntro";
import { linkClasses } from "@/shared/components/ui/link-classes";

export const FeatureBuilder: React.FC = () => {
  const [feature, setFeature] = useState<FeatureDefinition>(DEFAULT_FEATURE);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFieldIndex, setEditingFieldIndex] = useState<number | null>(null);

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
      <PageIntro
        title="Feature Builder"
        aside={
          <Link to="/docs/feature-builder" className={linkClasses}>
            What is a feature?
          </Link>
        }
      >
        Describe one entity and its fields. The command creates its table,
        endpoints and screens in your project.
      </PageIntro>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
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

        <div className="lg:sticky lg:top-20 lg:col-span-4">
          <FeatureReviewPanel feature={feature} validation={validation} />
        </div>
      </div>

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
