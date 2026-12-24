import { describe, it, expect } from "vitest";
import {
  DEFAULT_FEATURE,
  validateFeatureName,
  validatePluralName,
  validateFieldName,
  validateFeatureField,
  validateFeatureDefinition,
} from "./command-builder";
import {
  RESERVED_FEATURE_NAMES,
  SYSTEM_FIELD_NAMES,
  type FeatureDefinition,
} from "./types";

describe("Feature Builder validation", () => {
  describe("Names, Plural Name, Reserved Names & Field Validation", () => {
    it("rejects reserved feature names for both singular and plural names", () => {
      for (const reserved of RESERVED_FEATURE_NAMES) {
        expect(validateFeatureName(reserved).isValid, `singular ${reserved}`).toBe(false);
        expect(validatePluralName(reserved).isValid, `plural ${reserved}`).toBe(false);
      }
      expect(validatePluralName("").isValid).toBe(true);
      expect(validatePluralName(undefined).isValid).toBe(true);
      expect(validatePluralName("Products").isValid).toBe(true);
      expect(validatePluralName("123Products").isValid).toBe(false);
      expect(validatePluralName("Bad Plural").isValid).toBe(false);
    });

    it("rejects all BaseEntity system field names and banned tokens", () => {
      for (const sysName of SYSTEM_FIELD_NAMES) {
        expect(validateFieldName(sysName).isValid, sysName).toBe(false);
      }
      for (const banned of ["eval", "Function", "require", "process", "constructor", "__proto__"]) {
        expect(validateFieldName(banned).isValid, banned).toBe(false);
      }
    });

    it("rejects duplicate fields (case-insensitive) and foreign key collisions", () => {
      const duplicateFeature: FeatureDefinition = {
        ...DEFAULT_FEATURE,
        fields: [
          { kind: "scalar", name: "Name", type: "string", required: true },
          { kind: "scalar", name: "name", type: "string", required: false },
        ],
      };
      const dupResult = validateFeatureDefinition(duplicateFeature);
      expect(dupResult.isValid).toBe(false);
      expect(dupResult.errors.some((e) => e.includes("Duplicate field name"))).toBe(true);

      const fkCollisionFeature: FeatureDefinition = {
        ...DEFAULT_FEATURE,
        fields: [
          {
            kind: "relationship",
            name: "Category",
            target: "Category",
            relationshipType: "many-to-one",
            required: true,
            display: "Name",
          },
          { kind: "scalar", name: "CategoryId", type: "Guid", required: true },
        ],
      };
      const fkResult = validateFeatureDefinition(fkCollisionFeature);
      expect(fkResult.isValid).toBe(false);
      expect(fkResult.errors.some((e) => e.includes("CategoryId"))).toBe(true);
    });

    it("rejects features with zero fields", () => {
      const emptyFields: FeatureDefinition = { ...DEFAULT_FEATURE, fields: [] };
      const res = validateFeatureDefinition(emptyFields);
      expect(res.isValid).toBe(false);
      expect(res.errors).toContain("At least one field is required.");
    });

    it("rejects invalid relationship targets, display fields, and delete behavior combinations", () => {
      expect(
        validateFeatureField({
          kind: "relationship",
          name: "Category",
          target: "",
          relationshipType: "many-to-one",
          required: true,
        }).isValid,
      ).toBe(false);

      expect(
        validateFeatureField({
          kind: "relationship",
          name: "Category",
          target: "123Invalid",
          relationshipType: "many-to-one",
          required: true,
        }).isValid,
      ).toBe(false);

      expect(
        validateFeatureField({
          kind: "relationship",
          name: "DomainRef",
          target: "Domain",
          relationshipType: "many-to-one",
          required: true,
        }).isValid,
      ).toBe(false);

      expect(
        validateFeatureField({
          kind: "relationship",
          name: "Category",
          target: "Category",
          relationshipType: "many-to-one",
          required: true,
          display: "Bad Name",
        }).isValid,
      ).toBe(false);

      // set-null on required to-one is invalid
      const setNullRequired = validateFeatureField({
        kind: "relationship",
        name: "Category",
        target: "Category",
        relationshipType: "many-to-one",
        required: true,
        deleteBehavior: "set-null",
      });
      expect(setNullRequired.isValid).toBe(false);
      expect(setNullRequired.errors.some((e) => e.includes("set-null"))).toBe(true);

      // set-null on optional to-one is valid (with prerequisite warning)
      const setNullOptional = validateFeatureField({
        kind: "relationship",
        name: "Category",
        target: "Category",
        relationshipType: "many-to-one",
        required: false,
        deleteBehavior: "set-null",
      });
      expect(setNullOptional.isValid).toBe(true);
      expect(setNullOptional.warnings.some((w) => w.includes("Category"))).toBe(true);

      // to-many cannot be marked required
      expect(
        validateFeatureField({
          kind: "relationship",
          name: "Tags",
          target: "Tag",
          relationshipType: "many-to-many",
          required: true,
        }).isValid,
      ).toBe(false);
    });

    it("rejects invalid scalar and media constraints", () => {
      // string minLength > maxLength
      expect(
        validateFeatureField({
          kind: "scalar",
          name: "Code",
          type: "string",
          required: true,
          minLength: 20,
          maxLength: 10,
        }).isValid,
      ).toBe(false);

      // decimal scale > precision
      expect(
        validateFeatureField({
          kind: "scalar",
          name: "Amount",
          type: "decimal",
          required: true,
          precision: 4,
          scale: 6,
        }).isValid,
      ).toBe(false);

      // numeric minimum > maximum
      expect(
        validateFeatureField({
          kind: "scalar",
          name: "Quantity",
          type: "int",
          required: true,
          minimum: 100,
          maximum: 10,
        }).isValid,
      ).toBe(false);

      // media non-integer / non-positive maxSize
      expect(
        validateFeatureField({
          kind: "media",
          name: "Avatar",
          mediaKind: "image",
          cardinality: "single",
          required: false,
          maxSize: 0,
        }).isValid,
      ).toBe(false);

      expect(
        validateFeatureField({
          kind: "media",
          name: "Avatar",
          mediaKind: "image",
          cardinality: "single",
          required: false,
          maxSize: 1234.5,
        }).isValid,
      ).toBe(false);

      // media maxFiles on single cardinality
      expect(
        validateFeatureField({
          kind: "media",
          name: "Avatar",
          mediaKind: "image",
          cardinality: "single",
          required: false,
          maxSize: 1048576,
          maxFiles: 3,
        }).isValid,
      ).toBe(false);

      // media multiple marked required
      expect(
        validateFeatureField({
          kind: "media",
          name: "Gallery",
          mediaKind: "image",
          cardinality: "multiple",
          required: true,
          maxSize: 1048576,
          maxFiles: 5,
        }).isValid,
      ).toBe(false);
    });
  });

  describe("Default Feature Builder Sample Works on a Fresh Flatron Project", () => {
    it("is standalone (contains no uncreated relationship targets) and passes validation cleanly", () => {
      expect(
        DEFAULT_FEATURE.fields.some((field) => field.kind === "relationship"),
      ).toBe(false);

      const validation = validateFeatureDefinition(DEFAULT_FEATURE);
      expect(validation.isValid).toBe(true);
      expect(validation.errors).toHaveLength(0);
      expect(validation.warnings).toHaveLength(0);
    });
  });
});
