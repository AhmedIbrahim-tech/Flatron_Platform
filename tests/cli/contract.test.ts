import { execFileSync } from "node:child_process";
import path from "node:path";
import { expect, it } from "vitest";
import snapshot from "@/contract/cli-contract.json";
import {
  isModuleInstalled,
  validateModuleCompatibility,
} from "@/features/modules/module-compatibility";
import { MODULE_LIST } from "@/features/modules/modules-data";
import type { ModuleId } from "@/features/modules/types";
import {
  buildCliArgs,
  buildManifest,
  validateCompleteStack,
  validateProjectName,
} from "@/features/stack-builder/capabilities";
import { STACK_PRESETS } from "@/features/stack-builder/presets";
import type {
  FrontendConfiguration,
  StackConfiguration,
} from "@/features/stack-builder/types";
import {
  buildFeatureCliArgs,
  DEFAULT_FEATURE,
  validateFeatureName,
} from "@/features/features/command-builder";
import { RESERVED_FEATURE_NAMES } from "@/features/features/types";
import { cliPath, describeWithCli, importCli } from "../support/cli";
import { FIXTURE_STACKS } from "../fixtures/stacks";

const BASE = STACK_PRESETS["fullstack-react"].config;

/** Every combination of the given values, as objects. */
function combine<T extends object>(values: { [K in keyof T]: T[K][] }): T[] {
  return (Object.keys(values) as (keyof T)[]).reduce<T[]>(
    (rows, key) =>
      rows.flatMap((row) => values[key].map((value) => ({ ...row, [key]: value }))),
    [{} as T],
  );
}

const PROJECT_TYPES: StackConfiguration["projectType"][] = [
  "fullstack",
  "backend",
  "frontend",
];

const backendStacks: StackConfiguration[] = combine<
  Pick<StackConfiguration, "projectType"> &
    Pick<StackConfiguration["backend"], "presentation" | "architecture" | "orm" | "auth" | "signalR">
>({
  projectType: PROJECT_TYPES,
  presentation: ["Controllers", "Minimal API", "MVC", "Razor Pages"],
  architecture: ["CQRS + MediatR", "Application Services"],
  orm: ["EF Core", "Dapper", "EF Core + Dapper"],
  auth: ["Identity + JWT", "Identity + Cookies", "None"],
  signalR: [true, false],
}).map(({ projectType, ...backend }) => ({
  ...BASE,
  projectType,
  backend: { ...BASE.backend, ...backend },
}));

const frontendStacks: StackConfiguration[] = combine<
  Pick<
    FrontendConfiguration,
    "framework" | "tooling" | "language" | "styling" | "state" | "httpClient" | "forms" | "ui"
  >
>({
  framework: ["React", "Angular"],
  tooling: ["Vite", "Next.js", "Angular CLI"],
  language: ["TypeScript", "JavaScript"],
  styling: ["Tailwind CSS", "Bootstrap"],
  state: ["Zustand", "Redux Toolkit", "NgRx", "None"],
  httpClient: ["Axios", "Fetch", "Angular Http"],
  forms: ["React Hook Form + Zod", "Angular Reactive Forms", "None"],
  ui: ["shadcn/ui", "Material UI", "Ant Design", "Angular Material", "Ant Design Angular", "None"],
}).map((frontend) => ({
  ...BASE,
  projectType: "frontend",
  frontend: { ...BASE.frontend, ...frontend },
}));

const angularAuthStacks: StackConfiguration[] = combine<{
  projectType: StackConfiguration["projectType"];
  auth: StackConfiguration["backend"]["auth"];
  state: FrontendConfiguration["state"];
  includeI18n: boolean;
}>({
  projectType: PROJECT_TYPES,
  auth: ["Identity + JWT", "Identity + Cookies", "None"],
  state: ["NgRx", "None"],
  includeI18n: [true, false],
}).map(({ projectType, auth, ...frontend }) => ({
  ...STACK_PRESETS["fullstack-angular"].config,
  projectType,
  backend: { ...BASE.backend, auth },
  frontend: { ...STACK_PRESETS["fullstack-angular"].config.frontend, ...frontend },
}));

interface ResolvedOptions {
  modules: Record<string, unknown>;
  backend: Record<string, unknown>;
  frontend: Record<string, unknown>;
}

async function loadResolver() {
  const { parseArguments } = await importCli<{
    parseArguments: (argv: string[]) => Record<string, unknown>;
  }>("src/cli/arguments.js");
  const { resolveOptions } = await importCli<{
    resolveOptions: (parsed: Record<string, unknown>) => Promise<ResolvedOptions>;
  }>("src/cli/prompts.js");
  return (config: StackConfiguration) =>
    Promise.resolve().then(() =>
      resolveOptions(parseArguments(["node", "flatron", ...buildCliArgs(config)])),
    );
}

const describeStack = (config: StackConfiguration) => buildCliArgs(config).join(" ");

describeWithCli("Platform against the real CLI", () => {
  it("has a current contract snapshot", () => {
    const live = JSON.parse(
      execFileSync(process.execPath, [path.join(cliPath!, "scripts/export-contract.js")], {
        encoding: "utf8",
      }),
    );
    expect(snapshot, "run npm run contract:sync").toEqual(live);
  });

  it.each([
    ["backend", backendStacks],
    ["frontend", frontendStacks],
    ["Angular authentication", angularAuthStacks],
  ])("accepts and rejects the same %s stacks", async (_name, stacks) => {
    const resolve = await loadResolver();
    const mismatches: string[] = [];
    let accepted = 0;

    for (const config of stacks) {
      const platformAccepts = validateCompleteStack(config).isValid;
      const cliError = await resolve(config).then(
        () => null,
        (error: Error) => error.message,
      );
      if (platformAccepts) accepted += 1;
      if (platformAccepts !== (cliError === null)) {
        mismatches.push(`${describeStack(config)}: ${cliError ?? "accepted by the CLI only"}`);
      }
    }

    expect(mismatches).toEqual([]);
    expect(accepted).toBeGreaterThan(0);
    expect(accepted).toBeLessThan(stacks.length);
  }, 60_000);

  it("previews the options and modules the CLI resolves", async () => {
    const resolve = await loadResolver();
    const valid = [
      ...backendStacks,
      ...frontendStacks,
      ...angularAuthStacks,
      ...Object.values(FIXTURE_STACKS),
    ].filter((config) => validateCompleteStack(config).isValid);

    for (const config of valid) {
      const manifest = buildManifest(config);
      const options = await resolve(config);
      const name = describeStack(config);

      for (const side of ["backend", "frontend"] as const) {
        if (!manifest[side].enabled) continue;
        // The CLI adds the runtime version when it writes the manifest.
        const expected = Object.fromEntries(
          Object.entries(manifest[side]).filter(
            ([key]) => key !== "dotnet" && key !== "targetFramework",
          ),
        );
        expect(options[side], name).toMatchObject(expected);
      }
      const installed = Object.keys(manifest.modules).filter(
        (key) => manifest.modules[key as keyof typeof manifest.modules].enabled,
      );
      const resolved = Object.keys(manifest.modules).filter((key) =>
        Boolean(options.modules[key]),
      );
      expect(installed, name).toEqual(resolved);
    }
  }, 60_000);

  it("gives the CLI's module verdicts and reasons for every stack", async () => {
    const cli = await importCli<{
      validateModuleCompatibility: (
        id: ModuleId,
        manifest: unknown,
      ) => { compatible: boolean; reason?: string };
      isModuleEnabled: (manifest: unknown, id: ModuleId) => boolean;
    }>("src/module-generator/module.registry.js");

    for (const config of [...backendStacks, ...angularAuthStacks]) {
      const manifest = buildManifest(config);
      for (const { id } of MODULE_LIST) {
        const name = `${id} on ${describeStack(config)}`;
        expect(validateModuleCompatibility(id, manifest), name).toEqual(
          cli.validateModuleCompatibility(id, manifest),
        );
        expect(isModuleInstalled(manifest, id), name).toBe(
          cli.isModuleEnabled(manifest, id),
        );
      }
    }
  });

  it("validates project names like the CLI", async () => {
    const cli = await importCli<{
      validateProjectName: (value: unknown) => { ok: boolean };
    }>("src/utils/validation.js");
    const names = [
      "nexus-app", "MyApp", "My.App_2026", "a", "flatron-v4_api", "", "   ",
      "123app", "_myapp", "-myapp", ".hidden", "app.", "my..app", "../escape",
      "dir/app", "dir\\app", "C:\\Temp\\App", "My App", "MyApp!", "app$name",
      "CON", "con.app", "PRN", "AUX", "NUL", "COM1", "LPT9", "a".repeat(101),
      "a".repeat(100),
    ];
    for (const name of names) {
      expect(validateProjectName(name).isValid, `"${name}"`).toBe(
        cli.validateProjectName(name).ok,
      );
    }
  });

  it("validates feature names like the CLI", async () => {
    const cli = await importCli<{
      validateFeatureName: (name: string) => { ok: boolean };
    }>("src/feature-generator/utils/safe-generation.js");
    const names = [
      "Product", "OrderItem", "order-item", "order_item", "", "   ",
      "123Product", "Product Item", "Product*Bad", "Product/Sub", "Product:Bad",
      ...RESERVED_FEATURE_NAMES,
    ];
    for (const name of names) {
      expect(validateFeatureName(name).isValid, `"${name}"`).toBe(
        cli.validateFeatureName(name).ok,
      );
    }
  });

  it("builds the default feature from the generated command", async () => {
    const { parseFeatureArguments } = await importCli<{
      parseFeatureArguments: (argv: string[]) => Record<string, unknown> & {
        featureName: string;
        plural?: string;
      };
    }>("src/feature-generator/feature.arguments.js");
    const { buildFeatureConfig } = await importCli<{
      buildFeatureConfig: (input: Record<string, unknown>) => {
        feature: { singularName: string; pluralName: string };
        fields: { kind: string; name: string }[];
      };
    }>("src/feature-generator/feature.config.js");

    const parsed = parseFeatureArguments([
      "node",
      "flatron",
      ...buildFeatureCliArgs(DEFAULT_FEATURE),
    ]);
    const built = buildFeatureConfig({
      ...parsed,
      singularName: parsed.featureName,
      pluralName: parsed.plural,
      projectName: "FreshApp",
      manifest: buildManifest(BASE),
    });

    expect(built.feature).toMatchObject({
      singularName: "Product",
      pluralName: "Products",
    });
    expect(built.fields.map(({ name }) => name)).toEqual(
      DEFAULT_FEATURE.fields.map(({ name }) => name),
    );
  });
});
