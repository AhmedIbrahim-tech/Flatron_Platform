import {
  type FeatureDefinition,
  type FeatureField,
  type RelationshipType,
  type DeleteBehavior,
  RESERVED_FEATURE_NAMES,
  SYSTEM_FIELD_NAMES,
  BANNED_FIELD_TOKENS,
} from "./types";

const VALID_CSHARP = /^[A-Za-z_][A-Za-z0-9]*$/;
const VALID_TS = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const UNSAFE_FS_CHARS = /[<>:"|?*\\/]/;
const SAFE_UNQUOTED_SHELL_TOKEN = /^[A-Za-z0-9._/@-]+$/;
const BYTES_PER_MIB = 1024 * 1024;
const DEFAULT_MEDIA_MAX_SIZE_MB = 5;

const VALID_RELATIONSHIP_TYPES = new Set<RelationshipType>([
  "many-to-one",
  "one-to-many",
  "many-to-many",
  "one-to-one",
]);

const VALID_DELETE_BEHAVIORS = new Set<DeleteBehavior>([
  "restrict",
  "cascade",
  "set-null",
  "no-action",
]);

/**
 * Standalone default fields for the initial Product feature sample.
 * Does not reference external entities so the generated command runs cleanly
 * on a freshly scaffolded Flatron project.
 */
export const DEFAULT_FEATURE_FIELDS: FeatureField[] = [
  {
    kind: "scalar",
    name: "Name",
    type: "string",
    required: true,
    maxLength: 200,
  },
  {
    kind: "scalar",
    name: "Description",
    type: "string",
    required: false,
    maxLength: 1000,
  },
  {
    kind: "scalar",
    name: "Price",
    type: "decimal",
    required: true,
    minimum: 0,
    precision: 18,
    scale: 2,
  },
  {
    kind: "enum",
    name: "Status",
    enumName: "ProductStatus",
    values: ["Draft", "Active", "Archived"],
    required: true,
  },
];

export const DEFAULT_FEATURE: FeatureDefinition = {
  name: "Product",
  plural: "Products",
  mode: "fullstack",
  surface: "dashboard",
  featureType: "crud",
  permissions: true,
  localize: false,
  fields: DEFAULT_FEATURE_FIELDS,
};

export interface FieldValidationResult {
  ok: boolean;
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface FeatureValidationResult {
  ok: boolean;
  isValid: boolean;
  errors: string[];
  warnings: string[];
  nameError?: string;
  pluralError?: string;
  fieldErrors: Record<number, string[]>;
}

function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) {
      return true;
    }
  }
  return false;
}

/**
 * Strip ASCII control characters (newlines, carriage returns, NUL) so user-provided
 * text can never break out onto a new shell command line.
 */
function sanitizeControlChars(value: string): string {
  let result = "";
  let prevWasControl = false;
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) {
      if (!prevWasControl) {
        result += " ";
        prevWasControl = true;
      }
    } else {
      result += value[i];
      prevWasControl = false;
    }
  }
  return result.trim();
}

/**
 * Escape a value for safe placement inside a double-quoted shell argument
 * (POSIX sh/bash/zsh and PowerShell compatible for `, $, ", \).
 */
export function escapeDoubleQuotedArg(value: string): string {
  const sanitized = sanitizeControlChars(value);
  const escaped = sanitized
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\$/g, "\\$")
    .replace(/`/g, "\\`");
  return `"${escaped}"`;
}

/**
 * Format an arbitrary user-controlled CLI argument safely for shell copy/paste.
 * Safe identifier-like tokens stay unquoted unless `alwaysQuote` is requested;
 * everything else is safely escaped inside double quotes.
 */
export function formatShellArg(
  value: string,
  options?: { alwaysQuote?: boolean },
): string {
  const sanitized = sanitizeControlChars(value);
  if (
    !options?.alwaysQuote &&
    sanitized.length > 0 &&
    SAFE_UNQUOTED_SHELL_TOKEN.test(sanitized)
  ) {
    return sanitized;
  }
  return escapeDoubleQuotedArg(sanitized);
}

/**
 * Deterministically convert megabytes (MiB) to an integer byte count expected
 * by the Flatron CLI (`parseIntStrict` for `max-size`).
 */
export function mbToBytes(
  mb: number,
  fallbackMb = DEFAULT_MEDIA_MAX_SIZE_MB,
): number {
  const effectiveMb =
    Number.isFinite(mb) && mb > 0 ? mb : fallbackMb;
  return Math.max(1, Math.round(effectiveMb * BYTES_PER_MIB));
}

/**
 * Normalize a configured media max-size (in bytes) to a strictly positive integer.
 */
export function normalizeMediaMaxSizeBytes(
  bytes: number | undefined,
): number | undefined {
  if (bytes === undefined || !Number.isFinite(bytes) || bytes <= 0) {
    return undefined;
  }
  return Math.max(1, Math.round(bytes));
}

/**
 * Validates feature entity name matching Library safe-generation.js
 */
export function validateFeatureName(name: string): { ok: boolean; isValid: boolean; error?: string; name?: string } {
  if (!name || typeof name !== "string") {
    return { ok: false, isValid: false, error: "Feature name is required." };
  }

  const trimmed = name.trim();
  if (!trimmed) {
    return { ok: false, isValid: false, error: "Feature name cannot be empty." };
  }

  if (UNSAFE_FS_CHARS.test(trimmed) || hasControlChars(trimmed) || trimmed.includes(" ")) {
    return { ok: false, isValid: false, error: "Feature name contains unsupported characters." };
  }

  const pascal = trimmed
    .replace(/[^A-Za-z0-9]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");

  if (!VALID_CSHARP.test(pascal) || !VALID_TS.test(pascal)) {
    return { ok: false, isValid: false, error: "Feature name must be a valid C# and TypeScript identifier." };
  }

  if (RESERVED_FEATURE_NAMES.has(pascal)) {
    return { ok: false, isValid: false, error: `Feature name "${pascal}" is reserved.` };
  }

  return { ok: true, isValid: true, name: pascal };
}

/**
 * Validates field property name matching Library safe-generation.js
 */
export function validateFieldName(name: string): { ok: boolean; isValid: boolean; error?: string; name?: string } {
  if (!name || typeof name !== "string") {
    return { ok: false, isValid: false, error: "Field name is required." };
  }

  const trimmed = name.trim();
  if (BANNED_FIELD_TOKENS.test(trimmed)) {
    return { ok: false, isValid: false, error: "Field definition contains disallowed tokens." };
  }

  const pascal = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);

  if (!VALID_CSHARP.test(pascal) || !VALID_TS.test(pascal)) {
    return { ok: false, isValid: false, error: `Field name "${trimmed}" is not a valid identifier.` };
  }

  if (SYSTEM_FIELD_NAMES.has(pascal)) {
    return { ok: false, isValid: false, error: `Field name "${pascal}" is reserved for BaseEntity infrastructure.` };
  }

  return { ok: true, isValid: true, name: pascal };
}

/**
 * Validates optional plural name matching CLI feature.config.js (uses validateFeatureName).
 */
export function validatePluralName(plural: string | undefined): {
  ok: boolean;
  isValid: boolean;
  error?: string;
  name?: string;
} {
  if (plural === undefined || plural === "") {
    return { ok: true, isValid: true };
  }

  const trimmed = plural.trim();
  if (!trimmed) {
    return { ok: true, isValid: true };
  }

  const result = validateFeatureName(trimmed);
  if (!result.ok) {
    return {
      ok: false,
      isValid: false,
      error: result.error?.replace(/^Feature name/, "Plural name") ?? "Plural name is invalid.",
    };
  }

  return result;
}

function getGeneratedForeignKeyName(field: FeatureField): string | null {
  const cleanName = field.name.trim();
  if (!cleanName) return null;
  const pascal = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);

  if (
    field.kind === "relationship" &&
    (field.relationshipType === "many-to-one" || field.relationshipType === "one-to-one")
  ) {
    return `${pascal}Id`;
  }

  if (field.kind === "media" && (field.cardinality ?? "single") === "single") {
    return `${pascal}Id`;
  }

  return null;
}

/**
 * Validates a single feature field against the Flatron CLI parser & normalizer rules
 * (field-parser.js, field-types.js, safe-generation.js), including duplicate checks
 * against sibling fields.
 */
export function validateFeatureField(
  field: FeatureField,
  existingFields?: FeatureField[],
  ignoreIndex?: number | null,
): FieldValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const nameResult = validateFieldName(field.name);
  if (!nameResult.ok && nameResult.error) {
    errors.push(nameResult.error);
  }

  const normalizedName = nameResult.name ?? field.name.trim();
  const normalizedLower = normalizedName.toLowerCase();
  const ownFkName = getGeneratedForeignKeyName(field);

  if (existingFields && normalizedName) {
    for (let i = 0; i < existingFields.length; i += 1) {
      if (ignoreIndex !== undefined && ignoreIndex !== null && i === ignoreIndex) {
        continue;
      }
      const other = existingFields[i];
      const otherTrimmed = other.name.trim();
      const otherPascal = otherTrimmed
        ? otherTrimmed.charAt(0).toUpperCase() + otherTrimmed.slice(1)
        : "";

      if (otherPascal && otherPascal.toLowerCase() === normalizedLower) {
        errors.push(`Duplicate field name "${normalizedName}". Field names must be unique.`);
        break;
      }

      const otherFkName = getGeneratedForeignKeyName(other);
      if (otherFkName && otherFkName.toLowerCase() === normalizedLower) {
        errors.push(
          `Field "${normalizedName}" conflicts with the generated foreign key "${otherFkName}" for "${other.name}".`,
        );
        break;
      }
      if (ownFkName && otherPascal && ownFkName.toLowerCase() === otherPascal.toLowerCase()) {
        errors.push(
          `Generated foreign key "${ownFkName}" for "${normalizedName}" conflicts with existing field "${other.name}".`,
        );
        break;
      }
    }
  }

  switch (field.kind) {
    case "scalar": {
      if (field.type === "string") {
        if (field.minLength !== undefined) {
          if (!Number.isInteger(field.minLength) || field.minLength < 0) {
            errors.push(`Field "${field.name}": min length must be a non-negative integer.`);
          }
        }
        if (field.maxLength !== undefined) {
          if (!Number.isInteger(field.maxLength) || field.maxLength < 1) {
            errors.push(`Field "${field.name}": max length must be a positive integer.`);
          }
        }
        if (
          field.minLength !== undefined &&
          field.maxLength !== undefined &&
          Number.isFinite(field.minLength) &&
          Number.isFinite(field.maxLength) &&
          field.minLength > field.maxLength
        ) {
          errors.push(`Field "${field.name}": min length cannot exceed max length.`);
        }
        if (
          field.minimum !== undefined ||
          field.maximum !== undefined ||
          field.precision !== undefined ||
          field.scale !== undefined
        ) {
          errors.push(`Field "${field.name}": numeric constraints are not valid on string fields.`);
        }
      } else if (field.type === "decimal") {
        const effectivePrecision = field.precision ?? 18;
        if (field.precision !== undefined) {
          if (!Number.isInteger(field.precision) || field.precision < 1 || field.precision > 38) {
            errors.push(`Field "${field.name}": decimal precision must be an integer between 1 and 38.`);
          }
        }
        if (field.scale !== undefined) {
          if (
            !Number.isInteger(field.scale) ||
            field.scale < 0 ||
            (Number.isInteger(effectivePrecision) && field.scale > effectivePrecision)
          ) {
            errors.push(
              `Field "${field.name}": decimal scale must be an integer between 0 and precision (${effectivePrecision}).`,
            );
          }
        }
        if (field.minimum !== undefined && !Number.isFinite(field.minimum)) {
          errors.push(`Field "${field.name}": minimum must be a valid number.`);
        }
        if (field.maximum !== undefined && !Number.isFinite(field.maximum)) {
          errors.push(`Field "${field.name}": maximum must be a valid number.`);
        }
        if (
          field.minimum !== undefined &&
          field.maximum !== undefined &&
          Number.isFinite(field.minimum) &&
          Number.isFinite(field.maximum) &&
          field.minimum > field.maximum
        ) {
          errors.push(`Field "${field.name}": minimum value cannot exceed maximum value.`);
        }
        if (field.minLength !== undefined || field.maxLength !== undefined) {
          errors.push(`Field "${field.name}": string length constraints are not valid on decimal fields.`);
        }
      } else if (field.type === "int" || field.type === "long" || field.type === "double") {
        if (field.minimum !== undefined && !Number.isFinite(field.minimum)) {
          errors.push(`Field "${field.name}": minimum must be a valid number.`);
        }
        if (field.maximum !== undefined && !Number.isFinite(field.maximum)) {
          errors.push(`Field "${field.name}": maximum must be a valid number.`);
        }
        if (
          field.minimum !== undefined &&
          field.maximum !== undefined &&
          Number.isFinite(field.minimum) &&
          Number.isFinite(field.maximum) &&
          field.minimum > field.maximum
        ) {
          errors.push(`Field "${field.name}": minimum value cannot exceed maximum value.`);
        }
        if (field.minLength !== undefined || field.maxLength !== undefined) {
          errors.push(`Field "${field.name}": string length constraints are not valid on ${field.type} fields.`);
        }
        if (field.precision !== undefined || field.scale !== undefined) {
          errors.push(`Field "${field.name}": precision/scale constraints only apply to decimal fields.`);
        }
      } else {
        if (
          field.minLength !== undefined ||
          field.maxLength !== undefined ||
          field.minimum !== undefined ||
          field.maximum !== undefined ||
          field.precision !== undefined ||
          field.scale !== undefined
        ) {
          errors.push(`Field "${field.name}": length/range constraints are not supported on ${field.type} fields.`);
        }
      }
      break;
    }

    case "enum": {
      const effectiveEnumName = (field.enumName ?? "").trim() || normalizedName;
      if (!effectiveEnumName || !VALID_CSHARP.test(effectiveEnumName)) {
        errors.push(`Invalid enum name "${effectiveEnumName}". Must be a valid C# identifier.`);
      } else if (BANNED_FIELD_TOKENS.test(effectiveEnumName)) {
        errors.push(`Enum name "${effectiveEnumName}" contains disallowed tokens.`);
      }

      const rawValues = Array.isArray(field.values) ? field.values : [];
      const values = rawValues.map((v) => String(v).trim()).filter(Boolean);
      if (values.length === 0) {
        errors.push(`Enum "${effectiveEnumName || field.name}" requires at least one value.`);
      } else {
        const seen = new Set<string>();
        for (const val of values) {
          if (!VALID_CSHARP.test(val)) {
            errors.push(`Invalid enum value "${val}" for ${effectiveEnumName || field.name}. Must be a valid identifier.`);
          } else if (BANNED_FIELD_TOKENS.test(val)) {
            errors.push(`Enum value "${val}" contains disallowed tokens.`);
          }
          const lower = val.toLowerCase();
          if (seen.has(lower)) {
            errors.push(`Duplicate enum value "${val}" for ${effectiveEnumName || field.name}.`);
          }
          seen.add(lower);
        }
      }
      break;
    }

    case "relationship": {
      const target = (field.target ?? "").trim();
      if (!target) {
        errors.push(`Relationship "${field.name}" requires a target entity.`);
      } else if (!VALID_CSHARP.test(target)) {
        errors.push(`Invalid relationship target "${target}". Must be a valid C# entity identifier.`);
      } else if (BANNED_FIELD_TOKENS.test(target)) {
        errors.push(`Relationship target "${target}" contains disallowed tokens.`);
      } else if (RESERVED_FEATURE_NAMES.has(target)) {
        errors.push(`Relationship target "${target}" is a reserved framework name.`);
      }

      if (!VALID_RELATIONSHIP_TYPES.has(field.relationshipType)) {
        errors.push(`Invalid relationship type "${String(field.relationshipType)}".`);
      }

      const display = (field.display ?? "Name").trim() || "Name";
      if (!VALID_CSHARP.test(display)) {
        errors.push(`Invalid relationship display member "${display}". Must be a valid C# identifier.`);
      } else if (BANNED_FIELD_TOKENS.test(display)) {
        errors.push(`Relationship display member "${display}" contains disallowed tokens.`);
      }

      if (field.deleteBehavior && !VALID_DELETE_BEHAVIORS.has(field.deleteBehavior)) {
        errors.push(
          `Invalid delete behavior "${String(field.deleteBehavior)}". Expected restrict, cascade, set-null, or no-action.`,
        );
      }

      const toMany =
        field.relationshipType === "many-to-many" || field.relationshipType === "one-to-many";
      if (toMany && field.required === true) {
        errors.push(
          `Relationship "${field.name}": ${field.relationshipType} relationships cannot be marked required.`,
        );
      }
      if (!toMany && field.deleteBehavior === "set-null" && field.required !== false) {
        errors.push(
          `Relationship "${field.name}": delete behavior "set-null" requires the relationship to be optional.`,
        );
      }

      if (target && errors.length === 0) {
        warnings.push(
          `Target entity "${target}" must already exist in .fullstack-app.json before running this command (create it first with: flatron create feature ${target}).`,
        );
      }
      break;
    }

    case "media": {
      if (field.mediaKind !== "file" && field.mediaKind !== "image") {
        errors.push(`Invalid media kind "${String(field.mediaKind)}". Expected "file" or "image".`);
      }
      const cardinality = field.cardinality ?? "single";
      if (cardinality !== "single" && cardinality !== "multiple") {
        errors.push(`Invalid media cardinality "${String(cardinality)}". Expected "single" or "multiple".`);
      }
      if (cardinality === "multiple" && field.required === true) {
        errors.push(`Media field "${field.name}": multiple-file media fields cannot be marked required.`);
      }
      if (field.maxSize !== undefined) {
        if (!Number.isFinite(field.maxSize) || !Number.isInteger(field.maxSize) || field.maxSize <= 0) {
          errors.push(`Media field "${field.name}": max-size must be a positive integer byte count.`);
        }
      }
      if (field.maxFiles !== undefined) {
        if (cardinality === "single") {
          errors.push(`Media field "${field.name}": max-files only applies to multiple-file media fields.`);
        } else if (!Number.isFinite(field.maxFiles) || !Number.isInteger(field.maxFiles) || field.maxFiles < 1) {
          errors.push(`Media field "${field.name}": max-files must be an integer >= 1.`);
        }
      }
      break;
    }

    case "richText":
      break;
  }

  // Final CLI-parity check: CLI field-parser.js rejects BANNED tokens anywhere in the serialized --field flag
  const serialized = serializeFieldFlag(field);
  if (BANNED_FIELD_TOKENS.test(serialized) && !errors.some((e) => e.includes("disallowed tokens"))) {
    errors.push(`Field "${field.name}" contains disallowed tokens.`);
  }

  return {
    ok: errors.length === 0,
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validates the complete FeatureDefinition against the Flatron CLI contract
 * (feature.config.js, safe-generation.js, field-parser.js, field-types.js).
 */
export function validateFeatureDefinition(feature: FeatureDefinition): FeatureValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const fieldErrors: Record<number, string[]> = {};

  const nameResult = validateFeatureName(feature.name);
  let nameError: string | undefined;
  if (!nameResult.ok && nameResult.error) {
    nameError = nameResult.error;
    errors.push(nameResult.error);
  }

  const pluralResult = validatePluralName(feature.plural);
  let pluralError: string | undefined;
  if (!pluralResult.ok && pluralResult.error) {
    pluralError = pluralResult.error;
    errors.push(pluralResult.error);
  }

  if (!Array.isArray(feature.fields) || feature.fields.length === 0) {
    errors.push("At least one field is required.");
  } else {
    feature.fields.forEach((field, index) => {
      const result = validateFeatureField(field, feature.fields, index);
      if (result.errors.length > 0) {
        fieldErrors[index] = result.errors;
        for (const err of result.errors) {
          if (!errors.includes(err)) {
            errors.push(err);
          }
        }
      }
      for (const warn of result.warnings) {
        if (!warnings.includes(warn)) {
          warnings.push(warn);
        }
      }
    });
  }

  return {
    ok: errors.length === 0,
    isValid: errors.length === 0,
    errors,
    warnings,
    nameError,
    pluralError,
    fieldErrors,
  };
}

/**
 * Serialize a single field into the exact Flatron CLI --field definition string.
 * Strictly adheres to Library field-parser.js formatFieldFlag implementation.
 */
export function serializeFieldFlag(field: FeatureField): string {
  const fieldName = sanitizeControlChars(field.name);

  switch (field.kind) {
    case "scalar": {
      const req = field.required ? "required" : "optional";
      const parts: string[] = [fieldName, field.type, req];

      if (field.type === "string") {
        if (field.maxLength !== undefined && Number.isFinite(field.maxLength) && field.maxLength > 0) {
          parts.push(`max=${Math.round(field.maxLength)}`);
        }
        if (field.minLength !== undefined && Number.isFinite(field.minLength) && field.minLength > 0) {
          parts.push(`min=${Math.round(field.minLength)}`);
        }
      } else if (field.type === "decimal") {
        if (field.precision !== undefined && Number.isFinite(field.precision) && Math.round(field.precision) !== 18) {
          parts.push(`precision=${Math.round(field.precision)}`);
        }
        if (field.scale !== undefined && Number.isFinite(field.scale) && Math.round(field.scale) !== 2) {
          parts.push(`scale=${Math.round(field.scale)}`);
        }
        if (field.minimum !== undefined && Number.isFinite(field.minimum)) {
          parts.push(`min=${field.minimum}`);
        }
        if (field.maximum !== undefined && Number.isFinite(field.maximum)) {
          parts.push(`maximum=${field.maximum}`);
        }
      } else if (
        field.type === "int" ||
        field.type === "long" ||
        field.type === "double"
      ) {
        if (field.minimum !== undefined && Number.isFinite(field.minimum)) {
          parts.push(`min=${field.minimum}`);
        }
        if (field.maximum !== undefined && Number.isFinite(field.maximum)) {
          parts.push(`maximum=${field.maximum}`);
        }
      }
      return parts.join(":");
    }

    case "enum": {
      const parts: string[] = [fieldName, "enum"];
      const enumName = sanitizeControlChars(field.enumName || "") || `${fieldName}Status`;
      parts.push(`name=${enumName}`);
      const cleanValues = field.values
        .map((v) => sanitizeControlChars(v))
        .filter(Boolean);
      parts.push(`values=${cleanValues.join("|")}`);
      parts.push(field.required ? "required" : "optional");
      return parts.join(":");
    }

    case "relationship": {
      const target = sanitizeControlChars(field.target || "") || "TargetEntity";
      const parts: string[] = [
        fieldName,
        "relationship",
        `target=${target}`,
        `type=${field.relationshipType}`,
      ];

      const toMany =
        field.relationshipType === "many-to-many" ||
        field.relationshipType === "one-to-many";

      if (!toMany) {
        parts.push(field.required === false ? "optional" : "required");
      }

      const display = sanitizeControlChars(field.display || "") || "Name";
      parts.push(`display=${display}`);

      if (field.deleteBehavior) {
        parts.push(`delete=${field.deleteBehavior.toLowerCase()}`);
      }

      return parts.join(":");
    }

    case "media": {
      const cardinality = field.cardinality ?? "single";
      const req = cardinality === "multiple" ? "optional" : field.required ? "required" : "optional";
      const parts: string[] = [fieldName, field.mediaKind, cardinality, req];
      const maxSizeBytes = normalizeMediaMaxSizeBytes(field.maxSize);
      if (maxSizeBytes !== undefined) {
        parts.push(`max-size=${maxSizeBytes}`);
      }
      if (
        cardinality === "multiple" &&
        field.maxFiles !== undefined &&
        Number.isFinite(field.maxFiles) &&
        field.maxFiles > 0
      ) {
        parts.push(`max-files=${Math.max(1, Math.round(field.maxFiles))}`);
      }
      return parts.join(":");
    }

    case "richText": {
      return `${fieldName}:richText:${field.required ? "required" : "optional"}`;
    }
  }
}

/**
 * Generate full non-interactive CLI command string matching Library CLI flags.
 */
export function buildFeatureCliCommand(
  feature: FeatureDefinition,
  options?: { multiline?: boolean },
): string {
  const cleanFeatureName = sanitizeControlChars(feature.name || "") || "MyFeature";
  const parts: string[] = [
    "flatron",
    "create",
    "feature",
    formatShellArg(cleanFeatureName),
    "--yes",
  ];

  const cleanPlural = sanitizeControlChars(feature.plural || "");
  if (cleanPlural) {
    parts.push(`--plural ${formatShellArg(cleanPlural)}`);
  }

  if (feature.mode === "fullstack") {
    parts.push("--fullstack");
  } else if (feature.mode === "backend") {
    parts.push("--backend-only");
  } else if (feature.mode === "frontend") {
    parts.push("--frontend-only");
  }

  if (feature.surface) {
    parts.push(`--surface ${feature.surface}`);
  }

  if (feature.featureType === "readonly") {
    parts.push("--type readonly");
  }

  if (feature.permissions === false) {
    parts.push("--no-permissions");
  } else if (feature.permissions === true) {
    parts.push("--permissions");
  }

  if (feature.localize) {
    parts.push("--localize");
  }

  // Feature operations flags
  if (feature.operations) {
    if (feature.operations.search === false) parts.push("--no-search");
    if (feature.operations.pagination === false) parts.push("--no-pagination");
    if (feature.featureType !== "readonly") {
      if (feature.operations.create === false) parts.push("--no-create");
      if (feature.operations.update === false) parts.push("--no-update");
      if (feature.operations.delete === false) parts.push("--no-delete");
      if (feature.operations.restore === false) parts.push("--no-restore");
    }
  }

  // Feature label flags
  if (feature.labels) {
    if (feature.labels.enSingular) {
      parts.push(`--label-en-singular ${formatShellArg(feature.labels.enSingular, { alwaysQuote: true })}`);
    }
    if (feature.labels.enPlural) {
      parts.push(`--label-en-plural ${formatShellArg(feature.labels.enPlural, { alwaysQuote: true })}`);
    }
    if (feature.labels.arSingular) {
      parts.push(`--label-ar-singular ${formatShellArg(feature.labels.arSingular, { alwaysQuote: true })}`);
    }
    if (feature.labels.arPlural) {
      parts.push(`--label-ar-plural ${formatShellArg(feature.labels.arPlural, { alwaysQuote: true })}`);
    }
  }

  const fieldFlags = feature.fields.map(
    (field) => `--field ${formatShellArg(serializeFieldFlag(field), { alwaysQuote: true })}`,
  );

  if (options?.multiline) {
    return [
      parts.join(" "),
      ...fieldFlags.map((flag) => `  ${flag}`),
    ].join(" \\\n");
  }

  return [...parts, ...fieldFlags].join(" ");
}

/**
 * Simple interactive command without pre-defined fields.
 */
export function buildInteractiveFeatureCommand(featureName?: string): string {
  const cleanName = sanitizeControlChars(featureName || "") || "MyFeature";
  return `flatron create feature ${formatShellArg(cleanName)}`;
}

