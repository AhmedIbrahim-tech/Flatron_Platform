import { describe, it, expect } from "vitest";
import {
  serializeFieldFlag,
  buildFeatureCliCommand,
  buildInteractiveFeatureCommand,
  validateFeatureName,
  validateFieldName,
  mbToBytes,
  normalizeMediaMaxSizeBytes,
  formatShellArg,
  escapeDoubleQuotedArg,
} from "./command-builder";
import type { FeatureDefinition } from "./types";

describe("Feature Command Builder", () => {
  it("serializes scalar string field with length validation", () => {
    const serialized = serializeFieldFlag({
      kind: "scalar",
      name: "Name",
      type: "string",
      required: true,
      minLength: 3,
      maxLength: 200,
    });
    expect(serialized).toBe("Name:string:required:max=200:min=3");
  });

  it("serializes scalar decimal field with custom precision and numeric constraints", () => {
    const serialized = serializeFieldFlag({
      kind: "scalar",
      name: "Price",
      type: "decimal",
      required: true,
      minimum: 0,
      precision: 10,
      scale: 4,
    });
    expect(serialized).toBe("Price:decimal:required:precision=10:scale=4:min=0");
  });

  it("serializes scalar decimal field with default precision omitting default precision/scale tokens", () => {
    const serialized = serializeFieldFlag({
      kind: "scalar",
      name: "Price",
      type: "decimal",
      required: true,
      minimum: 0,
      precision: 18,
      scale: 2,
    });
    expect(serialized).toBe("Price:decimal:required:min=0");
  });

  it("serializes enum field with pipe-separated values", () => {
    const serialized = serializeFieldFlag({
      kind: "enum",
      name: "Status",
      enumName: "ProductStatus",
      values: ["Draft", "Active", "Archived"],
      required: true,
    });
    expect(serialized).toBe("Status:enum:name=ProductStatus:values=Draft|Active|Archived:required");
  });

  it("serializes relationship field with target and display", () => {
    const serialized = serializeFieldFlag({
      kind: "relationship",
      name: "Category",
      target: "Category",
      relationshipType: "many-to-one",
      required: true,
      display: "Name",
      deleteBehavior: "restrict",
    });
    expect(serialized).toBe("Category:relationship:target=Category:type=many-to-one:required:display=Name:delete=restrict");
  });

  it("serializes media field with single cardinality and size limit", () => {
    const serialized = serializeFieldFlag({
      kind: "media",
      name: "CoverImage",
      mediaKind: "image",
      cardinality: "single",
      required: false,
      maxSize: 5242880,
    });
    expect(serialized).toBe("CoverImage:image:single:optional:max-size=5242880");
  });

  it("serializes richText field", () => {
    const serialized = serializeFieldFlag({
      kind: "richText",
      name: "Content",
      required: true,
    });
    expect(serialized).toBe("Content:richText:required");
  });

  it("builds complete non-interactive feature command", () => {
    const feature: FeatureDefinition = {
      name: "Product",
      plural: "Products",
      mode: "fullstack",
      surface: "dashboard",
      featureType: "crud",
      permissions: true,
      localize: false,
      fields: [
        {
          kind: "scalar",
          name: "Name",
          type: "string",
          required: true,
          maxLength: 200,
        },
        {
          kind: "scalar",
          name: "Price",
          type: "decimal",
          required: true,
          minimum: 0,
        },
      ],
    };

    const cmd = buildFeatureCliCommand(feature);
    expect(cmd).toContain("flatron create feature Product --yes");
    expect(cmd).toContain("--plural Products");
    expect(cmd).toContain("--fullstack");
    expect(cmd).toContain("--surface dashboard");
    expect(cmd).toContain("--permissions");
    expect(cmd).toContain('--field "Name:string:required:max=200"');
    expect(cmd).toContain('--field "Price:decimal:required:min=0"');
  });

  it("builds interactive feature command", () => {
    expect(buildInteractiveFeatureCommand("Order")).toBe("flatron create feature Order");
  });

  // GOLDEN PARITY CASE C: Product CRUD feature with scalar and relationship fields
  it("Golden Parity Case C: Product CRUD with string, decimal, and relationship", () => {
    const feature: FeatureDefinition = {
      name: "Product",
      plural: "Products",
      mode: "fullstack",
      surface: "dashboard",
      featureType: "crud",
      permissions: true,
      localize: true,
      operations: {
        list: true,
        getById: true,
        create: true,
        update: true,
        delete: true,
        restore: false,
        search: true,
        pagination: true,
      },
      labels: {
        enSingular: "Product",
        enPlural: "Products",
        arSingular: "منتج",
        arPlural: "منتجات",
      },
      fields: [
        {
          kind: "scalar",
          name: "Name",
          type: "string",
          required: true,
          maxLength: 100,
          minLength: 2,
        },
        {
          kind: "scalar",
          name: "Price",
          type: "decimal",
          required: true,
          precision: 18,
          scale: 2,
          minimum: 0,
        },
        {
          kind: "relationship",
          name: "Category",
          target: "Category",
          relationshipType: "many-to-one",
          required: true,
          display: "Name",
          deleteBehavior: "restrict",
        },
      ],
    };

    const cmd = buildFeatureCliCommand(feature);
    expect(cmd).toBe(
      'flatron create feature Product --yes --plural Products --fullstack --surface dashboard --permissions --localize --no-restore --label-en-singular "Product" --label-en-plural "Products" --label-ar-singular "منتج" --label-ar-plural "منتجات" --field "Name:string:required:max=100:min=2" --field "Price:decimal:required:min=0" --field "Category:relationship:target=Category:type=many-to-one:required:display=Name:delete=restrict"'
    );
  });

  it("handles Read-Only feature type and flags", () => {
    const feature: FeatureDefinition = {
      name: "AuditLog",
      plural: "AuditLogs",
      mode: "backend",
      surface: "public",
      featureType: "readonly",
      permissions: false,
      localize: false,
      operations: {
        list: true,
        getById: true,
        create: false,
        update: false,
        delete: false,
        restore: false,
        search: false,
        pagination: false,
      },
      fields: [
        {
          kind: "scalar",
          name: "Action",
          type: "string",
          required: true,
        },
      ],
    };

    const cmd = buildFeatureCliCommand(feature);
    expect(cmd).toContain("--type readonly");
    expect(cmd).toContain("--backend-only");
    expect(cmd).toContain("--surface public");
    expect(cmd).toContain("--no-permissions");
    expect(cmd).toContain("--no-search");
    expect(cmd).toContain("--no-pagination");
    expect(cmd).not.toContain("--create");
    expect(cmd).not.toContain("--update");
    expect(cmd).not.toContain("--delete");
  });

  describe("Validation Parity", () => {
    it("validates feature name against PascalCase and reserved words", () => {
      expect(validateFeatureName("Product").isValid).toBe(true);
      expect(validateFeatureName("Product").name).toBe("Product");
      expect(validateFeatureName("").isValid).toBe(false);
      expect(validateFeatureName("Product*").isValid).toBe(false);
      expect(validateFeatureName("Product Item").isValid).toBe(false);
      expect(validateFeatureName("123Product").isValid).toBe(false);
      expect(validateFeatureName("Domain").isValid).toBe(false);
      expect(validateFeatureName("Entity").isValid).toBe(false);
      expect(validateFeatureName("Common").isValid).toBe(false);
    });

    it("validates field name against system names and banned tokens", () => {
      expect(validateFieldName("Title").isValid).toBe(true);
      expect(validateFieldName("Id").isValid).toBe(false);
      expect(validateFieldName("CreatedAtUtc").isValid).toBe(false);
      expect(validateFieldName("UpdatedAtUtc").isValid).toBe(false);
      expect(validateFieldName("eval").isValid).toBe(false);
      expect(validateFieldName("require").isValid).toBe(false);
      expect(validateFieldName("123Field").isValid).toBe(false);
    });
  });

  describe("P0 Serialization & Shell Safety Regressions", () => {
    const baseFeature = (overrides: Partial<FeatureDefinition> = {}): FeatureDefinition => ({
      name: "Product",
      plural: "Products",
      mode: "fullstack",
      surface: "dashboard",
      featureType: "crud",
      permissions: true,
      localize: false,
      fields: [
        {
          kind: "scalar",
          name: "Name",
          type: "string",
          required: true,
          maxLength: 200,
        },
      ],
      ...overrides,
    });

    it("1. explicitly emits --surface dashboard", () => {
      const cmd = buildFeatureCliCommand(baseFeature({ surface: "dashboard" }));
      expect(cmd).toContain("--surface dashboard");
    });

    it("2. explicitly emits --surface public", () => {
      const cmd = buildFeatureCliCommand(baseFeature({ surface: "public" }));
      expect(cmd).toContain("--surface public");
    });

    it("3. explicitly emits --surface both instead of relying on CLI defaults", () => {
      const cmd = buildFeatureCliCommand(baseFeature({ surface: "both" }));
      expect(cmd).toContain("--surface both");
    });

    it("4. serializes required many-to-one relationship with :required", () => {
      const flag = serializeFieldFlag({
        kind: "relationship",
        name: "Category",
        target: "Category",
        relationshipType: "many-to-one",
        required: true,
        display: "Name",
        deleteBehavior: "restrict",
      });
      expect(flag).toBe(
        "Category:relationship:target=Category:type=many-to-one:required:display=Name:delete=restrict",
      );
    });

    it("5. serializes optional many-to-one relationship with explicit :optional", () => {
      const flag = serializeFieldFlag({
        kind: "relationship",
        name: "ParentCategory",
        target: "Category",
        relationshipType: "many-to-one",
        required: false,
        display: "Name",
        deleteBehavior: "set-null",
      });
      expect(flag).toBe(
        "ParentCategory:relationship:target=Category:type=many-to-one:optional:display=Name:delete=set-null",
      );
    });

    it("6. serializes required one-to-one relationship with :required", () => {
      const flag = serializeFieldFlag({
        kind: "relationship",
        name: "Profile",
        target: "UserProfile",
        relationshipType: "one-to-one",
        required: true,
        display: "DisplayName",
        deleteBehavior: "cascade",
      });
      expect(flag).toBe(
        "Profile:relationship:target=UserProfile:type=one-to-one:required:display=DisplayName:delete=cascade",
      );
    });

    it("7. serializes optional one-to-one relationship with explicit :optional", () => {
      const flag = serializeFieldFlag({
        kind: "relationship",
        name: "BillingAddress",
        target: "Address",
        relationshipType: "one-to-one",
        required: false,
        display: "Street",
        deleteBehavior: "set-null",
      });
      expect(flag).toBe(
        "BillingAddress:relationship:target=Address:type=one-to-one:optional:display=Street:delete=set-null",
      );
    });

    it("does not emit :required or :optional on to-many relationships", () => {
      const m2m = serializeFieldFlag({
        kind: "relationship",
        name: "Tags",
        target: "Tag",
        relationshipType: "many-to-many",
        required: false,
        display: "Name",
        deleteBehavior: "cascade",
      });
      expect(m2m).toBe("Tags:relationship:target=Tag:type=many-to-many:display=Name:delete=cascade");
    });

    it("8. converts whole MB media size to exact integer bytes", () => {
      expect(mbToBytes(5)).toBe(5242880);
      expect(mbToBytes(10)).toBe(10485760);
      const flag = serializeFieldFlag({
        kind: "media",
        name: "CoverImage",
        mediaKind: "image",
        cardinality: "single",
        required: true,
        maxSize: mbToBytes(5),
      });
      expect(flag).toBe("CoverImage:image:single:required:max-size=5242880");
    });

    it("9. converts fractional MB media size to deterministic integer bytes and never emits floats", () => {
      expect(mbToBytes(1.5)).toBe(1572864);
      expect(mbToBytes(1.1)).toBe(1153434);
      expect(mbToBytes(0.3)).toBe(314573);
      expect(Number.isInteger(mbToBytes(2.3))).toBe(true);
      expect(normalizeMediaMaxSizeBytes(1153433.6)).toBe(1153434);

      const flagFromFloat = serializeFieldFlag({
        kind: "media",
        name: "Document",
        mediaKind: "file",
        cardinality: "single",
        required: false,
        maxSize: 1.1 * 1048576, // 1153433.6
      });
      expect(flagFromFloat).toBe("Document:file:single:optional:max-size=1153434");
      expect(flagFromFloat).not.toMatch(/max-size=\d+\.\d+/);

      const multiFlag = serializeFieldFlag({
        kind: "media",
        name: "Gallery",
        mediaKind: "image",
        cardinality: "multiple",
        required: true,
        maxSize: 2.3 * 1048576,
        maxFiles: 8.4,
      });
      expect(multiFlag).toBe("Gallery:image:multiple:optional:max-size=2411725:max-files=8");
    });

    it("serializes numeric scalar maximum using CLI-accepted maximum= token", () => {
      const decimalFlag = serializeFieldFlag({
        kind: "scalar",
        name: "Discount",
        type: "decimal",
        required: true,
        minimum: 0,
        maximum: 99.5,
      });
      expect(decimalFlag).toBe("Discount:decimal:required:min=0:maximum=99.5");
    });

    it("10. serializes multiple fields, relationships, enums, media, and richText together", () => {
      const cmd = buildFeatureCliCommand(
        baseFeature({
          name: "Article",
          plural: "Articles",
          surface: "both",
          fields: [
            { kind: "scalar", name: "Title", type: "string", required: true, maxLength: 180, minLength: 3 },
            { kind: "enum", name: "Status", enumName: "ArticleStatus", values: ["Draft", "Published"], required: true },
            {
              kind: "relationship",
              name: "Author",
              target: "Author",
              relationshipType: "many-to-one",
              required: true,
              display: "FullName",
              deleteBehavior: "restrict",
            },
            {
              kind: "relationship",
              name: "Reviewer",
              target: "User",
              relationshipType: "many-to-one",
              required: false,
              display: "Email",
              deleteBehavior: "set-null",
            },
            {
              kind: "relationship",
              name: "FeaturedSlot",
              target: "Slot",
              relationshipType: "one-to-one",
              required: false,
              display: "Code",
              deleteBehavior: "set-null",
            },
            {
              kind: "media",
              name: "Banner",
              mediaKind: "image",
              cardinality: "single",
              required: false,
              maxSize: mbToBytes(2.5),
            },
            { kind: "richText", name: "Body", required: true },
          ],
        }),
      );

      expect(cmd).toContain("--surface both");
      expect(cmd).toContain('--field "Title:string:required:max=180:min=3"');
      expect(cmd).toContain('--field "Status:enum:name=ArticleStatus:values=Draft|Published:required"');
      expect(cmd).toContain(
        '--field "Author:relationship:target=Author:type=many-to-one:required:display=FullName:delete=restrict"',
      );
      expect(cmd).toContain(
        '--field "Reviewer:relationship:target=User:type=many-to-one:optional:display=Email:delete=set-null"',
      );
      expect(cmd).toContain(
        '--field "FeaturedSlot:relationship:target=Slot:type=one-to-one:optional:display=Code:delete=set-null"',
      );
      expect(cmd).toContain('--field "Banner:image:single:optional:max-size=2621440"');
      expect(cmd).toContain('--field "Body:richText:required"');
    });

    it("11. safely escapes special shell characters across feature names, plurals, labels, fields, and interactive commands", () => {
      expect(escapeDoubleQuotedArg('A "B" $C `D` \\E')).toBe('"A \\"B\\" \\$C \\`D\\` \\\\E"');
      expect(formatShellArg("Product")).toBe("Product");
      expect(formatShellArg("My Product; rm -rf /")).toBe('"My Product; rm -rf /"');
      expect(formatShellArg("Line1\nLine2")).toBe('"Line1 Line2"');

      const unsafeFeature: FeatureDefinition = {
        name: 'Order $(whoami); "bad"',
        plural: "Orders `id`",
        mode: "fullstack",
        surface: "both",
        featureType: "crud",
        permissions: true,
        localize: false,
        labels: {
          enSingular: 'Item "Pro" $99',
          enPlural: "Items\\All `now`",
          arSingular: "عنصر\nجديد",
        },
        fields: [
          {
            kind: "enum",
            name: "State",
            enumName: 'State"$(x)',
            values: ["Open", 'Closed"Now', "Wait$1"],
            required: true,
          },
          {
            kind: "relationship",
            name: "Owner",
            target: 'User"Bad',
            relationshipType: "many-to-one",
            required: false,
            display: "Name$1",
          },
        ],
      };

      const cmd = buildFeatureCliCommand(unsafeFeature);
      expect(cmd).not.toContain("\n");
      expect(cmd).not.toContain("\r");
      expect(cmd).toContain('flatron create feature "Order \\$(whoami); \\"bad\\"" --yes');
      expect(cmd).toContain('--plural "Orders \\`id\\`"');
      expect(cmd).toContain('--label-en-singular "Item \\"Pro\\" \\$99"');
      expect(cmd).toContain('--label-en-plural "Items\\\\All \\`now\\`"');
      expect(cmd).toContain('--label-ar-singular "عنصر جديد"');
      expect(cmd).toContain('--field "State:enum:name=State\\"\\$(x):values=Open|Closed\\"Now|Wait\\$1:required"');
      expect(cmd).toContain('--field "Owner:relationship:target=User\\"Bad:type=many-to-one:optional:display=Name\\$1"');

      const interactive = buildInteractiveFeatureCommand('Order; $(id)\nnext');
      expect(interactive).toBe('flatron create feature "Order; \\$(id) next"');
      expect(interactive).not.toContain("\n");
    });
  });
});
