import {
  type FeatureDefinition,
  type FeatureField,
  type FeatureLabels,
  type RelationshipType,
  type DeleteBehavior,
  RESERVED_FEATURE_NAMES,
  SYSTEM_FIELD_NAMES,
  BANNED_FIELD_TOKENS,
} from "./types";
import {
  formatShellArg,
  quoteShellArg,
  stripControlChars,
  type Shell,
} from "./shell";

const VALID_CSHARP = /^[A-Za-z_][A-Za-z0-9]*$/;
const VALID_TS = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const UNSAFE_FS_CHARS = /[<>:"|?*\\/]/;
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
  // The CLI rejects --permissions until the Permissions module is installed.
  permissions: false,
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
  labelErrors: Partial<Record<keyof FeatureLabels, string>>;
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

const MAX_LABEL_LENGTH = 100;

/**
 * Labels are the only free text in a command. Quotes and backslashes cannot
 * survive every shell and npm launcher intact, so they are refused, and the
 * CLI reads a value starting with "-" as another flag.
 */
export function validateLabel(value: string): string | undefined {
  const label = value.trim();
  if (hasControlChars(label) || /["\\]/.test(label)) {
    return "Labels cannot contain double quotes, backslashes or line breaks.";
  }
  if (label.startsWith("-")) {
    return "Labels cannot start with a hyphen.";
  }
  if (label.length > MAX_LABEL_LENGTH) {
    return `Labels are limited to ${MAX_LABEL_LENGTH} characters.`;
  }
  return undefined;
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
          `Target entity "${target}" must already exist in .fullstack-app.json before running this command (create it first with: npx flatron create feature ${target}).`,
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
export function validateFeatureDefinition(
  feature: FeatureDefinition,
  { projectHasAuth = false }: { projectHasAuth?: boolean } = {},
): FeatureValidationResult {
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

  const labelErrors: FeatureValidationResult["labelErrors"] = {};
  for (const [key, value] of Object.entries(feature.labels ?? {})) {
    const error = value ? validateLabel(value) : undefined;
    if (error) {
      labelErrors[key as keyof FeatureLabels] = error;
      if (!errors.includes(error)) errors.push(error);
    }
  }

  if (feature.permissions) {
    warnings.push(
      'The Permissions module must be installed first (npx flatron create module permissions).',
    );
  }
  if (projectHasAuth && feature.surface !== "dashboard" && feature.mode !== "frontend") {
    warnings.push(
      "The API still requires sign-in, so visitors cannot load the public pages. To make this data public, add [AllowAnonymous] (or .AllowAnonymous()) to the feature's Search and ById endpoints.",
    );
  }
  if (
    feature.mode !== "backend" &&
    feature.fields?.some((field) => field.kind === "richText")
  ) {
    warnings.push(
      'Rich text fields need the Rich Text module for their editor (npx flatron create module rich-text).',
    );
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
    labelErrors,
    fieldErrors,
  };
}

/**
 * Serialize a single field into the exact Flatron CLI --field definition string.
 * Strictly adheres to Library field-parser.js formatFieldFlag implementation.
 */
export function serializeFieldFlag(field: FeatureField): string {
  const fieldName = stripControlChars(field.name);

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
      const enumName = stripControlChars(field.enumName || "") || `${fieldName}Status`;
      parts.push(`name=${enumName}`);
      const cleanValues = field.values
        .map((v) => stripControlChars(v))
        .filter(Boolean);
      parts.push(`values=${cleanValues.join("|")}`);
      parts.push(field.required ? "required" : "optional");
      return parts.join(":");
    }

    case "relationship": {
      const target = stripControlChars(field.target || "") || "TargetEntity";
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

      const display = stripControlChars(field.display || "") || "Name";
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

const MODE_FLAGS = {
  fullstack: "--fullstack",
  backend: "--backend-only",
  frontend: "--frontend-only",
};

const LABEL_FLAGS = {
  enSingular: "--label-en-singular",
  enPlural: "--label-en-plural",
  arSingular: "--label-ar-singular",
  arPlural: "--label-ar-plural",
} satisfies Record<keyof FeatureLabels, string>;

/** The arguments passed to `flatron`, one array entry per argument. */
export function buildFeatureCliArgs(feature: FeatureDefinition): string[] {
  const isReadOnly = feature.featureType === "readonly";
  const args = [stripControlChars(feature.name) || "MyFeature", "--yes"];

  const plural = stripControlChars(feature.plural ?? "");
  if (plural) args.push("--plural", plural);

  args.push(MODE_FLAGS[feature.mode], "--surface", feature.surface);
  if (isReadOnly) args.push("--type", "readonly");
  args.push(feature.permissions ? "--permissions" : "--no-permissions");

  const { operations } = feature;
  if (operations?.search === false) args.push("--no-search");
  if (operations?.pagination === false) args.push("--no-pagination");
  if (!isReadOnly) {
    if (operations?.create === false) args.push("--no-create");
    if (operations?.update === false) args.push("--no-update");
    if (operations?.delete === false) args.push("--no-delete");
    if (operations?.restore === false) args.push("--no-restore");
  }

  for (const [key, flag] of Object.entries(LABEL_FLAGS)) {
    const label = stripControlChars(
      feature.labels?.[key as keyof FeatureLabels] ?? "",
    );
    if (label) args.push(flag, label);
  }

  for (const field of feature.fields) {
    args.push("--field", serializeFieldFlag(field));
  }

  if (feature.migration && feature.mode !== "frontend") args.push("--migration");
  if (feature.dryRun) args.push("--dry-run");
  return args;
}

/** Free text and field definitions are quoted even when they are one word. */
const QUOTED_AFTER = new Set(["--field", ...Object.values(LABEL_FLAGS)]);

const CREATE_FEATURE = "npx flatron create feature";

/**
 * The non-interactive command for a feature, on one line because PowerShell
 * and bash continue lines differently.
 */
export function buildFeatureCliCommand(
  feature: FeatureDefinition,
  shell: Shell = "bash",
): string {
  const args = buildFeatureCliArgs(feature).map((arg, index, all) =>
    QUOTED_AFTER.has(all[index - 1])
      ? quoteShellArg(arg, shell)
      : formatShellArg(arg, shell),
  );
  return [CREATE_FEATURE, ...args].join(" ");
}

/** The command that opens the CLI wizard instead of passing every choice. */
export function buildInteractiveFeatureCommand(
  featureName?: string,
  shell: Shell = "bash",
): string {
  return `${CREATE_FEATURE} ${formatShellArg(featureName?.trim() || "MyFeature", shell)}`;
}
