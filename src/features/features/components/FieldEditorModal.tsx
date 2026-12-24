import React, { useState } from "react";
import {
  X,
  Plus,
  AlertCircle,
  Link2,
  FileImage,
  AlignLeft,
  ListOrdered,
  Type,
} from "lucide-react";
import type {
  FeatureField,
  FieldKind,
  ScalarFieldType,
  RelationshipType,
  DeleteBehavior,
  MediaKind,
  ScalarFieldConfig,
  EnumFieldConfig,
  RelationshipFieldConfig,
  MediaFieldConfig,
  RichTextFieldConfig,
} from "../types";
import { Modal } from "@/shared/components/ui/Modal";
import { mbToBytes, validateFeatureField } from "../command-builder";

const VALID_IDENTIFIER = /^[A-Za-z_][A-Za-z0-9]*$/;

const SCALAR_TYPES: ScalarFieldType[] = [
  "string",
  "int",
  "long",
  "decimal",
  "double",
  "boolean",
  "Guid",
  "DateTime",
  "DateTimeOffset",
];

const FIELD_KINDS: { kind: FieldKind; label: string; icon: React.ReactNode }[] = [
  { kind: "scalar", label: "Scalar", icon: <Type className="h-3.5 w-3.5" /> },
  { kind: "enum", label: "Enum", icon: <ListOrdered className="h-3.5 w-3.5" /> },
  { kind: "relationship", label: "Relation", icon: <Link2 className="h-3.5 w-3.5" /> },
  { kind: "media", label: "Media", icon: <FileImage className="h-3.5 w-3.5" /> },
  { kind: "richText", label: "Rich Text", icon: <AlignLeft className="h-3.5 w-3.5" /> },
];

const RELATIONSHIP_TYPES: { value: RelationshipType; label: string; desc: string }[] = [
  { value: "many-to-one", label: "Many to One", desc: "e.g. Product belongs to Category" },
  { value: "one-to-many", label: "One to Many", desc: "e.g. Category has many Products" },
  { value: "many-to-many", label: "Many to Many", desc: "e.g. Product has many Tags" },
  { value: "one-to-one", label: "One to One", desc: "e.g. User has one Profile" },
];

const DELETE_BEHAVIORS: DeleteBehavior[] = ["restrict", "cascade", "set-null", "no-action"];

interface FieldEditorModalProps {
  initialField?: FeatureField;
  existingFields?: FeatureField[];
  editingIndex?: number | null;
  onSave: (field: FeatureField) => void;
  onClose: () => void;
}

export const FieldEditorModal: React.FC<FieldEditorModalProps> = ({
  initialField,
  existingFields,
  editingIndex,
  onSave,
  onClose,
}) => {
  const [kind, setKind] = useState<FieldKind>(initialField?.kind || "scalar");
  const [name, setName] = useState(initialField?.name || "");
  const [required, setRequired] = useState(initialField?.required ?? true);

  const [scalarType, setScalarType] = useState<ScalarFieldType>(
    initialField?.kind === "scalar" ? initialField.type : "string",
  );
  const [minLength, setMinLength] = useState<string>(
    initialField?.kind === "scalar" && initialField.minLength !== undefined
      ? String(initialField.minLength)
      : "",
  );
  const [maxLength, setMaxLength] = useState<string>(
    initialField?.kind === "scalar" && initialField.maxLength !== undefined
      ? String(initialField.maxLength)
      : "",
  );
  const [numericMin, setNumericMin] = useState<string>(
    initialField?.kind === "scalar" && initialField.minimum !== undefined
      ? String(initialField.minimum)
      : "",
  );
  const [numericMax, setNumericMax] = useState<string>(
    initialField?.kind === "scalar" && initialField.maximum !== undefined
      ? String(initialField.maximum)
      : "",
  );
  const [precision, setPrecision] = useState<string>(
    initialField?.kind === "scalar" && initialField.precision !== undefined
      ? String(initialField.precision)
      : "18",
  );
  const [scale, setScale] = useState<string>(
    initialField?.kind === "scalar" && initialField.scale !== undefined
      ? String(initialField.scale)
      : "2",
  );

  const [enumName, setEnumName] = useState(
    initialField?.kind === "enum" ? initialField.enumName : "",
  );
  const [enumValues, setEnumValues] = useState<string[]>(
    initialField?.kind === "enum" ? initialField.values : ["Draft", "Active", "Archived"],
  );
  const [newValueInput, setNewValueInput] = useState("");

  const [targetEntity, setTargetEntity] = useState(
    initialField?.kind === "relationship" ? initialField.target : "",
  );
  const [relType, setRelType] = useState<RelationshipType>(
    initialField?.kind === "relationship" ? initialField.relationshipType : "many-to-one",
  );
  const [displayField, setDisplayField] = useState(
    initialField?.kind === "relationship" ? initialField.display || "Name" : "Name",
  );
  const [deleteBehavior, setDeleteBehavior] = useState<DeleteBehavior>(
    initialField?.kind === "relationship"
      ? initialField.deleteBehavior || "restrict"
      : "restrict",
  );

  const [mediaKind, setMediaKind] = useState<MediaKind>(
    initialField?.kind === "media" ? initialField.mediaKind : "image",
  );
  const [cardinality, setCardinality] = useState<"single" | "multiple">(
    initialField?.kind === "media" ? initialField.cardinality : "single",
  );
  const [maxSizeMb, setMaxSizeMb] = useState<string>(
    initialField?.kind === "media" && initialField.maxSize
      ? String(initialField.maxSize / 1048576)
      : "5",
  );
  const [maxFiles, setMaxFiles] = useState<string>(
    initialField?.kind === "media" && initialField.maxFiles
      ? String(initialField.maxFiles)
      : "5",
  );

  const [error, setError] = useState<string | null>(null);

  const isNameInvalid =
    error !== null &&
    !validateFeatureField(
      { kind: "richText", name: name.trim(), required: false },
      existingFields,
      editingIndex,
    ).isValid;

  const isCollectionField =
    (kind === "relationship" && (relType === "many-to-many" || relType === "one-to-many")) ||
    (kind === "media" && cardinality === "multiple");

  const handleAddEnumValue = () => {
    const val = newValueInput.trim();
    if (!val) return;
    if (!VALID_IDENTIFIER.test(val)) {
      setError(`Enum value "${val}" must be a valid C# identifier.`);
      return;
    }
    if (enumValues.some((existing) => existing.toLowerCase() === val.toLowerCase())) {
      setError(`Enum value "${val}" already exists.`);
      return;
    }
    setEnumValues([...enumValues, val]);
    setNewValueInput("");
    setError(null);
  };

  const handleRemoveEnumValue = (idx: number) => {
    setEnumValues(enumValues.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanName = name.trim();
    const effectiveRequired = isCollectionField ? false : required;

    let candidate: FeatureField;

    if (kind === "scalar") {
      let parsedMinLength: number | undefined;
      let parsedMaxLength: number | undefined;
      let parsedMinimum: number | undefined;
      let parsedMaximum: number | undefined;
      let parsedPrecision: number | undefined;
      let parsedScale: number | undefined;

      if (scalarType === "string") {
        if (minLength.trim() !== "") {
          if (!/^-?\d+$/.test(minLength.trim())) {
            setError("Min length must be an integer.");
            return;
          }
          parsedMinLength = Number.parseInt(minLength.trim(), 10);
        }
        if (maxLength.trim() !== "") {
          if (!/^-?\d+$/.test(maxLength.trim())) {
            setError("Max length must be an integer.");
            return;
          }
          parsedMaxLength = Number.parseInt(maxLength.trim(), 10);
        }
      }

      if (
        scalarType === "decimal" ||
        scalarType === "int" ||
        scalarType === "long" ||
        scalarType === "double"
      ) {
        if (numericMin.trim() !== "") {
          parsedMinimum = Number(numericMin.trim());
          if (!Number.isFinite(parsedMinimum)) {
            setError("Minimum value must be a valid number.");
            return;
          }
        }
        if (numericMax.trim() !== "") {
          parsedMaximum = Number(numericMax.trim());
          if (!Number.isFinite(parsedMaximum)) {
            setError("Maximum value must be a valid number.");
            return;
          }
        }
      }

      if (scalarType === "decimal") {
        if (precision.trim() !== "") {
          if (!/^-?\d+$/.test(precision.trim())) {
            setError("Precision must be an integer.");
            return;
          }
          parsedPrecision = Number.parseInt(precision.trim(), 10);
        }
        if (scale.trim() !== "") {
          if (!/^-?\d+$/.test(scale.trim())) {
            setError("Scale must be an integer.");
            return;
          }
          parsedScale = Number.parseInt(scale.trim(), 10);
        }
      }

      candidate = {
        kind: "scalar",
        name: cleanName,
        type: scalarType,
        required: effectiveRequired,
        ...(parsedMinLength !== undefined ? { minLength: parsedMinLength } : {}),
        ...(parsedMaxLength !== undefined ? { maxLength: parsedMaxLength } : {}),
        ...(parsedMinimum !== undefined ? { minimum: parsedMinimum } : {}),
        ...(parsedMaximum !== undefined ? { maximum: parsedMaximum } : {}),
        ...(parsedPrecision !== undefined ? { precision: parsedPrecision } : {}),
        ...(parsedScale !== undefined ? { scale: parsedScale } : {}),
      } satisfies ScalarFieldConfig;
    } else if (kind === "enum") {
      const eName = enumName.trim() || `${cleanName}Status`;
      candidate = {
        kind: "enum",
        name: cleanName,
        enumName: eName,
        values: enumValues,
        required: effectiveRequired,
      } satisfies EnumFieldConfig;
    } else if (kind === "relationship") {
      candidate = {
        kind: "relationship",
        name: cleanName,
        target: targetEntity.trim(),
        relationshipType: relType,
        required: effectiveRequired,
        display: displayField.trim() || "Name",
        deleteBehavior,
      } satisfies RelationshipFieldConfig;
    } else if (kind === "media") {
      const trimmedMb = maxSizeMb.trim();
      let bytes: number | undefined;
      if (trimmedMb !== "") {
        const parsedMb = Number(trimmedMb);
        if (!Number.isFinite(parsedMb) || parsedMb <= 0) {
          setError("Max size (MB) must be a positive number.");
          return;
        }
        bytes = mbToBytes(parsedMb);
      }

      let parsedMaxFiles: number | undefined;
      if (cardinality === "multiple" && maxFiles.trim() !== "") {
        if (!/^-?\d+$/.test(maxFiles.trim())) {
          setError("Max files count must be a positive integer.");
          return;
        }
        parsedMaxFiles = Number.parseInt(maxFiles.trim(), 10);
      }

      candidate = {
        kind: "media",
        name: cleanName,
        mediaKind,
        cardinality,
        required: effectiveRequired,
        ...(bytes !== undefined ? { maxSize: bytes } : {}),
        ...(parsedMaxFiles !== undefined ? { maxFiles: parsedMaxFiles } : {}),
      } satisfies MediaFieldConfig;
    } else {
      candidate = {
        kind: "richText",
        name: cleanName,
        required: effectiveRequired,
      } satisfies RichTextFieldConfig;
    }

    const result = validateFeatureField(candidate, existingFields, editingIndex);
    if (!result.isValid) {
      setError(result.errors[0] ?? "Field configuration is invalid.");
      return;
    }

    onSave(candidate);
  };

  return (
    <Modal
      title={initialField ? "Edit Field Definition" : "Add Feature Field"}
      description="Configure attribute data types, rules, and relationships."
      onClose={onClose}
    >
        {error && (
          <div id="field-error" role="alert" className="flex items-center gap-2 rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs text-danger shadow-xs">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="font-sans">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <fieldset>
            <legend className="text-xs font-semibold text-text-secondary">Field Kind</legend>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
              {FIELD_KINDS.map((item) => (
                <label
                  key={item.kind}
                  className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border p-2.5 text-[11px] font-semibold transition-all has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent ${
                    kind === item.kind
                      ? "border-accent/80 bg-accent-subtle text-text-primary shadow-xs ring-1 ring-accent/30"
                      : "border-border-subtle bg-surface-secondary text-text-muted hover:border-border-hover hover:bg-surface-hover hover:text-text-primary"
                  }`}
                >
                  <input
                    type="radio"
                    name="field-kind"
                    value={item.kind}
                    checked={kind === item.kind}
                    onChange={() => {
                      setKind(item.kind);
                      setError(null);
                    }}
                    className="sr-only"
                  />
                  <span className={kind === item.kind ? "text-accent" : "text-text-muted"}>
                    {item.icon}
                  </span>
                  <span className="font-heading">{item.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="field-field-name" className="text-xs font-semibold text-text-secondary">
                Field Name (PascalCase) <span className="text-danger">*</span>
              </label>
              <input
                id="field-field-name"
                data-autofocus
                spellCheck={false}
                autoComplete="off"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Title, Price, Category"
                aria-invalid={isNameInvalid}
                aria-describedby={isNameInvalid ? "field-error" : undefined}
                className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface-secondary px-3.5 py-2 font-mono text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:ring-2 focus:ring-accent/30 focus:bg-surface transition-all"
                required
              />
            </div>

            <div className="flex flex-col justify-end">
              <label
                className={`flex items-center gap-2.5 rounded-lg border border-border-subtle bg-surface-secondary px-3.5 py-2 text-xs text-text-secondary transition-all ${
                  isCollectionField
                    ? "opacity-60 cursor-not-allowed"
                    : "cursor-pointer hover:border-border-hover hover:bg-surface-hover"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isCollectionField ? false : required}
                  disabled={isCollectionField}
                  onChange={(e) => setRequired(e.target.checked)}
                  className="h-4 w-4 rounded border-border-main text-accent focus:ring-accent/30 accent-accent disabled:cursor-not-allowed"
                />
                <span className="font-semibold text-text-primary font-heading">
                  {isCollectionField ? "Optional (Collection)" : "Required (Non-nullable)"}
                </span>
              </label>
            </div>
          </div>

          {kind === "scalar" && (
            <div className="space-y-3.5 rounded-xl border border-border-subtle bg-surface-secondary/70 p-4">
              <div>
                <label htmlFor="field-data-type" className="text-xs font-semibold text-text-secondary">Data Type</label>
                <select
                  id="field-data-type"
                  value={scalarType}
                  onChange={(e) => setScalarType(e.target.value as ScalarFieldType)}
                  className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-xs text-text-primary focus:border-accent focus:ring-2 focus:ring-accent/30 transition-all"
                >
                  {SCALAR_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {scalarType === "string" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="field-min-length" className="text-xs text-text-muted">Min Length</label>
                    <input
                      id="field-min-length"
                      type="number"
                      value={minLength}
                      onChange={(e) => setMinLength(e.target.value)}
                      placeholder="0"
                      className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs text-text-primary"
                    />
                  </div>
                  <div>
                    <label htmlFor="field-max-length" className="text-xs text-text-muted">Max Length</label>
                    <input
                      id="field-max-length"
                      type="number"
                      value={maxLength}
                      onChange={(e) => setMaxLength(e.target.value)}
                      placeholder="200"
                      className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs text-text-primary"
                    />
                  </div>
                </div>
              )}

              {scalarType === "decimal" && (
                <div className="grid grid-cols-4 gap-2.5">
                  <div>
                    <label htmlFor="field-min" className="text-xs text-text-muted">Min</label>
                    <input
                      id="field-min"
                      type="number"
                      value={numericMin}
                      onChange={(e) => setNumericMin(e.target.value)}
                      placeholder="0"
                      className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs text-text-primary"
                    />
                  </div>
                  <div>
                    <label htmlFor="field-max" className="text-xs text-text-muted">Max</label>
                    <input
                      id="field-max"
                      type="number"
                      value={numericMax}
                      onChange={(e) => setNumericMax(e.target.value)}
                      placeholder="10000"
                      className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs text-text-primary"
                    />
                  </div>
                  <div>
                    <label htmlFor="field-precision" className="text-xs text-text-muted">Precision</label>
                    <input
                      id="field-precision"
                      type="number"
                      value={precision}
                      onChange={(e) => setPrecision(e.target.value)}
                      placeholder="18"
                      className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs text-text-primary"
                    />
                  </div>
                  <div>
                    <label htmlFor="field-scale" className="text-xs text-text-muted">Scale</label>
                    <input
                      id="field-scale"
                      type="number"
                      value={scale}
                      onChange={(e) => setScale(e.target.value)}
                      placeholder="2"
                      className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs text-text-primary"
                    />
                  </div>
                </div>
              )}

              {(scalarType === "int" || scalarType === "long" || scalarType === "double") && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="field-min-value" className="text-xs text-text-muted">Min Value</label>
                    <input
                      id="field-min-value"
                      type="number"
                      value={numericMin}
                      onChange={(e) => setNumericMin(e.target.value)}
                      placeholder="e.g. 0"
                      className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs text-text-primary"
                    />
                  </div>
                  <div>
                    <label htmlFor="field-max-value" className="text-xs text-text-muted">Max Value</label>
                    <input
                      id="field-max-value"
                      type="number"
                      value={numericMax}
                      onChange={(e) => setNumericMax(e.target.value)}
                      placeholder="e.g. 100"
                      className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs text-text-primary"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {kind === "enum" && (
            <div className="space-y-3.5 rounded-xl border border-border-subtle bg-surface-secondary/70 p-4">
              <div>
                <label htmlFor="field-enum-class-name" className="text-xs font-semibold text-text-secondary">Enum Class Name</label>
                <input
                  id="field-enum-class-name"
                  type="text"
                  value={enumName}
                  onChange={(e) => setEnumName(e.target.value)}
                  placeholder={`e.g. ${name || "Product"}Status`}
                  className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface px-3.5 py-2 font-mono text-xs text-text-primary"
                />
              </div>

              <div role="group" aria-label="Enum Values">
                <span className="text-xs font-semibold text-text-secondary">Enum Values</span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {enumValues.map((val, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-accent-subtle border border-accent-border px-2.5 py-1 font-mono text-xs text-accent-text font-medium"
                    >
                      {val}
                      <button
                        type="button"
                        onClick={() => handleRemoveEnumValue(idx)}
                        aria-label={`Remove ${val}`}
                        className="text-text-muted hover:text-danger transition-colors cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>

                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    aria-label="New enum value"
                    value={newValueInput}
                    onChange={(e) => setNewValueInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddEnumValue();
                      }
                    }}
                    placeholder="Add value (e.g. Pending, Completed)"
                    className="flex-1 rounded-lg border border-border-subtle bg-surface px-3.5 py-1.5 font-mono text-xs text-text-primary"
                  />
                  <button
                    type="button"
                    onClick={handleAddEnumValue}
                    className="flex items-center gap-1 rounded-lg bg-surface-secondary border border-border-subtle px-3.5 py-1.5 text-xs font-semibold text-text-primary hover:bg-surface-hover transition-all cursor-pointer shadow-xs"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {kind === "relationship" && (
            <div className="space-y-3.5 rounded-xl border border-border-subtle bg-surface-secondary/70 p-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="field-target-entity" className="text-xs font-semibold text-text-secondary">Target Entity</label>
                  <input
                    id="field-target-entity"
                    type="text"
                    value={targetEntity}
                    onChange={(e) => setTargetEntity(e.target.value)}
                    placeholder="e.g. Category, User"
                    className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface px-3.5 py-2 font-mono text-xs text-text-primary"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="field-display-property" className="text-xs font-semibold text-text-secondary">Display Property</label>
                  <input
                    id="field-display-property"
                    type="text"
                    value={displayField}
                    onChange={(e) => setDisplayField(e.target.value)}
                    placeholder="e.g. Name, Title"
                    className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface px-3.5 py-2 font-mono text-xs text-text-primary"
                  />
                </div>
              </div>

              <fieldset>
                <legend className="text-xs font-semibold text-text-secondary">Relationship Type</legend>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  {RELATIONSHIP_TYPES.map((rt) => (
                    <label
                      key={rt.value}
                      className={`flex cursor-pointer flex-col rounded-xl border p-2.5 text-left text-xs transition-all has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent ${
                        relType === rt.value
                          ? "border-accent/80 bg-accent-subtle text-text-primary shadow-xs ring-1 ring-accent/30"
                          : "border-border-subtle bg-surface text-text-secondary hover:border-border-hover hover:bg-surface-hover"
                      }`}
                    >
                      <input
                        type="radio"
                        name="relationship-type"
                        value={rt.value}
                        checked={relType === rt.value}
                        onChange={() => setRelType(rt.value)}
                        className="sr-only"
                      />
                      <span className="font-heading font-bold text-text-primary">{rt.label}</span>
                      <span className="font-mono text-[10px] text-text-muted">{rt.desc}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div>
                <label htmlFor="field-on-delete-behavior" className="text-xs font-semibold text-text-secondary">On Delete Behavior</label>
                <select
                  id="field-on-delete-behavior"
                  value={deleteBehavior}
                  onChange={(e) => setDeleteBehavior(e.target.value as DeleteBehavior)}
                  className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-xs text-text-primary"
                >
                  {DELETE_BEHAVIORS.map((db) => (
                    <option key={db} value={db}>
                      {db} {db === "restrict" ? "(default)" : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {kind === "media" && (
            <div className="space-y-3.5 rounded-xl border border-border-subtle bg-surface-secondary/70 p-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="field-media-kind" className="text-xs font-semibold text-text-secondary">Media Kind</label>
                  <select
                    id="field-media-kind"
                    value={mediaKind}
                    onChange={(e) => setMediaKind(e.target.value as MediaKind)}
                    className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-xs text-text-primary"
                  >
                    <option value="image">Image (jpg, png, webp)</option>
                    <option value="file">File (pdf, docx, any)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="field-cardinality" className="text-xs font-semibold text-text-secondary">Cardinality</label>
                  <select
                    id="field-cardinality"
                    value={cardinality}
                    onChange={(e) => setCardinality(e.target.value as "single" | "multiple")}
                    className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-xs text-text-primary"
                  >
                    <option value="single">Single File</option>
                    <option value="multiple">Multiple Files</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="field-max-size-mb" className="text-xs font-semibold text-text-secondary">Max Size (MB)</label>
                  <input
                    id="field-max-size-mb"
                    type="number"
                    step="any"
                    min="0.01"
                    value={maxSizeMb}
                    onChange={(e) => setMaxSizeMb(e.target.value)}
                    placeholder="5"
                    className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-xs text-text-primary"
                  />
                </div>
                {cardinality === "multiple" && (
                  <div>
                    <label htmlFor="field-max-files-count" className="text-xs font-semibold text-text-secondary">Max Files Count</label>
                    <input
                      id="field-max-files-count"
                      type="number"
                      value={maxFiles}
                      onChange={(e) => setMaxFiles(e.target.value)}
                      placeholder="8"
                      className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-xs text-text-primary"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {kind === "richText" && (
            <div className="rounded-xl border border-border-subtle bg-surface-secondary/70 p-4 text-xs text-text-secondary leading-relaxed">
              <span className="font-bold text-text-primary">Note on Rich Text:</span> Rich-text
              fields store structured JSON documents with Tiptap editor support.
              Ensure your project has the <strong className="font-mono text-accent">rich-text</strong> module
              installed from the Module Explorer.
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-border-subtle pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-xs font-semibold text-text-muted hover:bg-surface-secondary hover:text-text-primary transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-accent-solid px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-accent-solid-hover active:scale-[0.985] transition-all cursor-pointer"
            >
              {initialField ? "Update Field" : "Add Field"}
            </button>
          </div>
        </form>
    </Modal>
  );
};
