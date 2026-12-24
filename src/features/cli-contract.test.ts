import { describe, it, expect } from "vitest";
import {
  DEFAULT_FEATURE,
  buildFeatureCliCommand,
  validateFeatureName,
  validatePluralName,
  validateFieldName,
  validateFeatureField,
  validateFeatureDefinition,
} from "./features/command-builder";
import {
  RESERVED_FEATURE_NAMES,
  SYSTEM_FIELD_NAMES,
  type FeatureDefinition,
} from "./features/types";
import {
  validateProjectName,
  validateCompleteStack,
  buildCliCommand,
  FRONTEND_UIS,
} from "./stack-builder/capabilities";
import { STACK_PRESETS, getPresetConfig } from "./stack-builder/presets";

async function importCliModule<T = Record<string, unknown>>(
  relativePath: string,
): Promise<T> {
  const url = new URL(`../../../flatron/${relativePath}`, import.meta.url).href;
  return (await import(/* @vite-ignore */ url)) as T;
}

const HAS_LOCAL_CLI = await (async () => {
  try {
    await importCliModule("src/utils/validation.js");
    return true;
  } catch {
    return false;
  }
})();

/**
 * Minimal POSIX double-quote shell tokenizer to feed Platform-generated CLI commands
 * directly into the real Flatron CLI argument parsers.
 */
function tokenizeShellCommand(command: string): string[] {
  const tokens: string[] = [];
  let current = "";
  let inQuotes = false;
  let escaping = false;

  for (let i = 0; i < command.length; i += 1) {
    const ch = command[i];
    if (escaping) {
      current += ch;
      escaping = false;
      continue;
    }
    if (inQuotes && ch === "\\") {
      escaping = true;
      continue;
    }
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (!inQuotes && /\s/.test(ch)) {
      if (current.length > 0) {
        tokens.push(current);
        current = "";
      }
      continue;
    }
    current += ch;
  }

  if (current.length > 0) {
    tokens.push(current);
  }
  return tokens;
}

describe("P1 CLI Contract Parity — Feature Builder & Stack Builder", () => {
  describe("1. Project Name Validation 1:1 Parity with Flatron CLI", () => {
    const projectNameCases: Array<{ name: string; expectedValid: boolean }> = [
      { name: "nexus-app", expectedValid: true },
      { name: "MyApp", expectedValid: true },
      { name: "My.App_2026", expectedValid: true },
      { name: "a", expectedValid: true },
      { name: "flatron-v4_api", expectedValid: true },
      { name: "", expectedValid: false },
      { name: "   ", expectedValid: false },
      { name: "123app", expectedValid: false },
      { name: "_myapp", expectedValid: false },
      { name: "-myapp", expectedValid: false },
      { name: ".hidden", expectedValid: false },
      { name: "app.", expectedValid: false },
      { name: "my..app", expectedValid: false },
      { name: "../escape", expectedValid: false },
      { name: "dir/app", expectedValid: false },
      { name: "dir\\app", expectedValid: false },
      { name: "C:\\Temp\\App", expectedValid: false },
      { name: "My App", expectedValid: false },
      { name: "MyApp!", expectedValid: false },
      { name: "app$name", expectedValid: false },
      { name: "CON", expectedValid: false },
      { name: "con.app", expectedValid: false },
      { name: "PRN", expectedValid: false },
      { name: "AUX", expectedValid: false },
      { name: "NUL", expectedValid: false },
      { name: "COM1", expectedValid: false },
      { name: "LPT9", expectedValid: false },
      { name: "a".repeat(101), expectedValid: false },
      { name: "a".repeat(100), expectedValid: true },
    ];

    it("validates all edge cases consistently on Platform", () => {
      for (const { name, expectedValid } of projectNameCases) {
        const result = validateProjectName(name);
        expect(result.isValid, `Project name "${name}"`).toBe(expectedValid);
      }
    });

    it.runIf(HAS_LOCAL_CLI)(
      "matches local flatron/src/utils/validation.js validateProjectName 1:1",
      async () => {
        const cliValidation = await importCliModule<{
          validateProjectName: (value: unknown) => { ok: boolean; error?: string };
        }>("src/utils/validation.js");

        for (const { name } of projectNameCases) {
          const platformResult = validateProjectName(name);
          const cliResult = cliValidation.validateProjectName(name);
          expect(
            platformResult.isValid,
            `Mismatch for project name "${name}" (CLI ok=${cliResult.ok}, err=${cliResult.error})`,
          ).toBe(cliResult.ok);
        }
      },
    );
  });

  describe("2. Feature Name, Plural Name, Reserved Names & Field Validation", () => {
    const featureNameCases = [
      "Product",
      "OrderItem",
      "order-item",
      "order_item",
      "",
      "   ",
      "123Product",
      "Product Item",
      "Product*Bad",
      "Product/Sub",
      "Product:Bad",
      ...Array.from(RESERVED_FEATURE_NAMES),
    ];

    it.runIf(HAS_LOCAL_CLI)(
      "matches local flatron/src/feature-generator/utils/safe-generation.js validateFeatureName 1:1",
      async () => {
        const cliSafe = await importCliModule<{
          validateFeatureName: (name: string) => { ok: boolean; error?: string };
        }>("src/feature-generator/utils/safe-generation.js");

        for (const name of featureNameCases) {
          const platformResult = validateFeatureName(name);
          const cliResult = cliSafe.validateFeatureName(name);
          expect(
            platformResult.isValid,
            `Feature name mismatch for "${name}" (CLI ok=${cliResult.ok})`,
          ).toBe(cliResult.ok);
        }
      },
    );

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

  describe("3. Unsupported / Phantom Options Treatment", () => {
    it("marks shadcn/ui, Angular Material, and NG-ZORRO disabled with 'Not supported yet'", () => {
      const reactConfig = getPresetConfig("fullstack-react")!;
      const angularConfig = getPresetConfig("fullstack-angular")!;

      for (const uiValue of ["shadcn/ui", "Angular Material", "Ant Design Angular"] as const) {
        const option = FRONTEND_UIS.find((item) => item.value === uiValue);
        expect(option).toBeDefined();
        const state = option?.getDisabledState?.(
          uiValue === "shadcn/ui" ? reactConfig : angularConfig,
        );
        expect(state?.disabled, uiValue).toBe(true);
        expect(state?.badge, uiValue).toBe("Not supported yet");
        expect(state?.reason, uiValue).toContain("Not supported yet");
      }
    });

    it("never generates phantom CLI flags (--no-swagger, --docker, --ui shadcn, --ui angular-material, --ui antd-angular)", () => {
      for (const presetId of Object.keys(STACK_PRESETS)) {
        const config = getPresetConfig(presetId)!;
        expect(validateCompleteStack(config).isValid, presetId).toBe(true);

        const cli = buildCliCommand(config);
        expect(cli).not.toContain("--no-swagger");
        expect(cli).not.toContain("--docker");
        expect(cli).not.toContain("--ui shadcn");
        expect(cli).not.toContain("--ui angular-material");
        expect(cli).not.toContain("--ui antd-angular");
      }
    });

    it.runIf(HAS_LOCAL_CLI)(
      "all Stack Builder presets parse and pass compatibility validation in the real local Flatron CLI",
      async () => {
        const cliArgs = await importCliModule<{
          parseArguments: (argv: string[]) => Record<string, unknown>;
        }>("src/cli/arguments.js");
        const cliNorm = await importCliModule<{
          normalizeBackendOptions: (raw: Record<string, unknown>, mode: string) => Record<string, unknown>;
          normalizeFrontendOptions: (raw: Record<string, unknown>) => Record<string, unknown>;
        }>("src/cli/normalize-options.js");
        const cliValidate = await importCliModule<{
          validateCompatibility: (cfg: Record<string, unknown>) => void;
        }>("src/cli/validate-options.js");

        for (const presetId of Object.keys(STACK_PRESETS)) {
          const config = getPresetConfig(presetId)!;
          const cmd = buildCliCommand(config);
          // Strip leading "npx flatron"
          const tokens = tokenizeShellCommand(cmd).slice(2);
          const parsed = cliArgs.parseArguments(["node", "flatron", ...tokens]);
          const mode = String(parsed.mode ?? "fullstack");
          const backend = cliNorm.normalizeBackendOptions(parsed, mode);
          const frontend = cliNorm.normalizeFrontendOptions(parsed);

          expect(() =>
            cliValidate.validateCompatibility({
              mode,
              backend: { ...backend, enabled: mode !== "frontend-only" },
              frontend: { ...frontend, enabled: mode !== "backend-only" },
            }),
          ).not.toThrow();
        }
      },
    );
  });

  describe("4. Default Feature Builder Sample Works on a Fresh Flatron Project", () => {
    it("is standalone (contains no uncreated relationship targets) and passes validation cleanly", () => {
      expect(
        DEFAULT_FEATURE.fields.some((field) => field.kind === "relationship"),
      ).toBe(false);

      const validation = validateFeatureDefinition(DEFAULT_FEATURE);
      expect(validation.isValid).toBe(true);
      expect(validation.errors).toHaveLength(0);
      expect(validation.warnings).toHaveLength(0);
    });

    it.runIf(HAS_LOCAL_CLI)(
      "parses and builds a valid feature config through the real local Flatron CLI",
      async () => {
        const cliFeatureArgs = await importCliModule<{
          parseFeatureArguments: (argv: string[]) => {
            featureName: string;
            plural?: string;
            mode?: string;
            surface?: string;
            featureType?: string;
            fields: unknown[];
            operations: Record<string, boolean>;
            labels: Record<string, string>;
            generatePermissions?: boolean;
            localizeContent?: boolean;
          };
        }>("src/feature-generator/feature.arguments.js");

        const cliFeatureConfig = await importCliModule<{
          buildFeatureConfig: (input: Record<string, unknown>) => {
            feature: { singularName: string; pluralName: string };
            fields: Array<{ kind: string; name: string }>;
          };
        }>("src/feature-generator/feature.config.js");

        const cmd = buildFeatureCliCommand(DEFAULT_FEATURE);
        // Strip leading "flatron create feature"
        const tokens = tokenizeShellCommand(cmd).slice(3);
        const parsed = cliFeatureArgs.parseFeatureArguments([
          "node",
          "create-fullstack-feature",
          ...tokens,
        ]);

        expect(parsed.featureName).toBe("Product");
        expect(parsed.plural).toBe("Products");
        expect(parsed.fields.length).toBe(DEFAULT_FEATURE.fields.length);

        const built = cliFeatureConfig.buildFeatureConfig({
          singularName: parsed.featureName,
          pluralName: parsed.plural,
          mode: parsed.mode,
          surface: parsed.surface,
          featureType: parsed.featureType,
          fields: parsed.fields,
          operations: parsed.operations,
          labels: parsed.labels,
          generatePermissions: parsed.generatePermissions,
          localizeContent: parsed.localizeContent,
          projectName: "FreshApp",
          manifest: {
            projectName: "FreshApp",
            backend: { enabled: true },
            frontend: { enabled: true, library: "react", framework: "vite" },
          },
        });

        expect(built.feature.singularName).toBe("Product");
        expect(built.feature.pluralName).toBe("Products");
        expect(built.fields.some((f) => f.kind === "relationship")).toBe(false);
      },
    );
  });
});
