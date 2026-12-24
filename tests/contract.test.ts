import { describe, expect, it } from "vitest";
import contract from "@/contract/cli-contract.json";
import { MODULE_LIST } from "@/features/modules/modules-data";
import type { OptionDefinition } from "@/features/stack-builder/capabilities";
import * as options from "@/features/stack-builder/capabilities";
import { DEFAULT_FEATURE, serializeFieldFlag } from "@/features/features/command-builder";
import type { StackConfiguration } from "@/features/stack-builder/types";
import { FIXTURE_STACKS } from "./fixtures/stacks";

/** The value `flag` gets for each choice the builder offers. */
function choices<T extends string>(
  flag: string,
  offered: OptionDefinition<T>[],
  apply: (config: StackConfiguration, value: T) => void,
) {
  const emitted = offered.map(({ value }) => {
    const config = structuredClone(FIXTURE_STACKS["preset-fullstack-react"]);
    apply(config, value);
    const args = options.buildCliArgs(config);
    return args[args.indexOf(flag) + 1];
  });
  return { flag, emitted };
}

/** Values the builder shows as unavailable everywhere; the CLI rejects them too. */
const DISPLAY_ONLY = ["angular-material", "antd-angular"];

describe("CLI contract snapshot", () => {
  it("offers exactly the CLI's modules, with every property", () => {
    const { modules } = contract;
    expect(MODULE_LIST.map(({ id }) => id)).toEqual(Object.keys(modules));
    for (const { category, ...platformModule } of MODULE_LIST) {
      expect(category).toBeTruthy();
      expect(platformModule).toEqual(modules[platformModule.id]);
    }
  });

  it.each([
    choices("--type", options.PROJECT_MODES, (c, v) => { c.projectType = v; }),
    choices("--backend-type", options.BACKEND_PRESENTATIONS, (c, v) => { c.projectType = "backend"; c.backend.presentation = v; }),
    choices("--architecture", options.BACKEND_ARCHITECTURES, (c, v) => { c.backend.architecture = v; }),
    choices("--mapping", options.BACKEND_MAPPINGS, (c, v) => { c.backend.mapping = v; }),
    choices("--orm", options.BACKEND_ORMS, (c, v) => { c.backend.orm = v; }),
    choices("--db", options.BACKEND_DATABASES, (c, v) => { c.backend.database = v; }),
    choices("--auth", options.BACKEND_AUTHS, (c, v) => { c.backend.auth = v; }),
    choices("--frontend", options.FRONTEND_FRAMEWORKS, (c, v) => { c.frontend.framework = v; }),
    choices("--frontend-tooling", options.FRONTEND_TOOLINGS, (c, v) => { c.frontend.tooling = v; }),
    choices("--language", options.FRONTEND_LANGUAGES, (c, v) => { c.frontend.language = v; }),
    choices("--styling", options.FRONTEND_STYLINGS, (c, v) => { c.frontend.styling = v; }),
    choices("--state", options.FRONTEND_STATES, (c, v) => { c.frontend.state = v; }),
    choices("--http", options.FRONTEND_HTTP_CLIENTS, (c, v) => { c.frontend.httpClient = v; }),
    choices("--forms", options.FRONTEND_FORMS, (c, v) => { c.frontend.forms = v; }),
    choices("--ui", options.FRONTEND_UIS, (c, v) => { c.frontend.ui = v; }),
  ])("maps every $flag choice to a CLI value and misses none", ({ flag, emitted }) => {
    const supported = Object.values(contract.options).find(
      (option) => option.flag === flag,
    )!.supported;
    expect(emitted.filter((value) => !DISPLAY_ONLY.includes(value!)).sort()).toEqual(
      [...supported].sort(),
    );
  });

  it("supports the same field kinds, types and operations", () => {
    const types = ["string", "int", "long", "decimal", "double", "boolean", "Guid", "DateTime", "DateTimeOffset"];
    expect(contract.fieldTypes).toEqual(types);
    expect(contract.mediaKinds).toEqual(["file", "image"]);
    expect(contract.relationshipTypes).toEqual([
      "many-to-one", "one-to-many", "many-to-many", "one-to-one",
    ]);
    expect([...contract.operations].sort()).toEqual([
      "create", "delete", "pagination", "restore", "search", "update",
    ]);
    expect(DEFAULT_FEATURE.fields.map(serializeFieldFlag)).toEqual([
      "Name:string:required:max=200",
      "Description:string:optional:max=1000",
      "Price:decimal:required:min=0",
      "Status:enum:name=ProductStatus:values=Draft|Active|Archived:required",
    ]);
  });
});
