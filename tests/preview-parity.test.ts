import { describe, expect, it } from "vitest";
import {
  buildCliArgs,
  buildManifest,
  CLI_GENERATOR_VERSION,
  MODULE_GENERATOR_VERSION,
  toProjectPascalCase,
} from "@/features/stack-builder/capabilities";
import { buildArchitectureTree, type TreeNode } from "@/features/stack-builder/architecture-tree";
import contract from "@/contract/cli-contract.json";
import { FIXTURE_STACKS } from "./fixtures/stacks";

interface Fixture {
  args: string[];
  manifest: unknown;
  paths: string[];
}

const fixtures = import.meta.glob<Fixture>("./fixtures/generated/*.json", {
  eager: true,
  import: "default",
});

function listTreePaths(root: TreeNode): string[] {
  const walk = (node: TreeNode, prefix: string): string[] =>
    (node.children ?? []).flatMap((child) => {
      const path = `${prefix}${child.name}`;
      return [path, ...walk(child, `${path}/`)];
    });
  return walk(root, "");
}

const treeOf = (id: string, change: Partial<(typeof FIXTURE_STACKS)[string]["backend"]> = {}) => {
  const config = FIXTURE_STACKS[id];
  return listTreePaths(
    buildArchitectureTree({ ...config, backend: { ...config.backend, ...change } }),
  );
};

describe("previews against generated projects", () => {
  it("has one recording per stack", () => {
    const recorded = Object.keys(fixtures).map((path) =>
      path.replace(/^.*\/|\.json$/g, ""),
    );
    expect(recorded.sort()).toEqual(Object.keys(FIXTURE_STACKS).sort());
  });

  describe.each(Object.entries(FIXTURE_STACKS))("%s", (id, config) => {
    const fixture = fixtures[`./fixtures/generated/${id}.json`];

    it("was recorded with the current command", () => {
      expect(fixture.args).toEqual(buildCliArgs(config));
    });

    it("previews the generated manifest exactly", () => {
      expect(buildManifest(config)).toEqual(fixture.manifest);
    });

    it("previews only files and folders that were generated", () => {
      const missing = listTreePaths(buildArchitectureTree(config)).filter(
        (path) =>
          !fixture.paths.some(
            (generated) => generated === path || generated.startsWith(`${path}/`),
          ),
      );
      expect(missing).toEqual([]);
    });

    it("previews every top-level entry except configuration files", () => {
      const shown = new Set(
        listTreePaths(buildArchitectureTree(config)).map((path) => path.split("/")[0]),
      );
      const folders = new Set(
        fixture.paths.filter((path) => path.includes("/")).map((path) => path.split("/")[0]),
      );
      expect([...folders].filter((folder) => !["public", ".vscode"].includes(folder) && !shown.has(folder))).toEqual([]);
    });
  });
});

describe("stacks used for the recordings", () => {
  it("use every value of every CLI option", () => {
    const used = Object.values(FIXTURE_STACKS).flatMap((config) => {
      const args = buildCliArgs(config);
      return args.flatMap((arg, index) =>
        arg.startsWith("--") ? [`${arg} ${args[index + 1]}`] : [],
      );
    });
    const missing = Object.values(contract.options).flatMap(({ flag, supported }) =>
      supported.map((value) => `${flag} ${value}`).filter((pair) => !used.includes(pair)),
    );
    expect(missing.filter((pair) => pair !== "--logging serilog")).toEqual([]);
  });
});

describe("manifest values", () => {
  it("uses the CLI's versions", () => {
    expect(CLI_GENERATOR_VERSION).toBe(contract.cliVersion);
    expect(MODULE_GENERATOR_VERSION).toBe(contract.moduleGeneratorVersion);
  });

  it("normalizes the project name to PascalCase", () => {
    expect(toProjectPascalCase("nexus-app")).toBe("NexusApp");
    expect(toProjectPascalCase("my-flatron-api")).toBe("MyFlatronApi");
    expect(toProjectPascalCase("MyApp")).toBe("MyApp");
  });
});

describe("architecture tree", () => {
  it("follows the architecture and presentation", () => {
    const cqrs = treeOf("preset-backend-api");
    expect(cqrs).toEqual(
      expect.arrayContaining(["API/Controllers", "Application/Features", "Application/Behaviors"]),
    );
    const services = treeOf("backend-dapper-services");
    expect(services).toEqual(expect.arrayContaining(["API/Endpoints", "Application/Modules"]));
    expect(services).not.toContain("API/Controllers");
    expect(services).not.toContain("Application/Behaviors");
  });

  it("shows the persistence classes of each data access option", () => {
    const context = "Infrastructure/Persistence/ApplicationDbContext.cs";
    const factory = "Infrastructure/Persistence/DbConnectionFactory.cs";
    const shown = (orm: "EF Core" | "Dapper" | "EF Core + Dapper") =>
      treeOf("preset-backend-api", { orm, auth: "None" }).filter((path) =>
        [context, factory].includes(path),
      );
    expect(shown("EF Core")).toEqual([context]);
    expect(shown("Dapper")).toEqual([factory]);
    expect(shown("EF Core + Dapper")).toEqual([context, factory]);
  });

  it("shows the SignalR hub only when selected", () => {
    expect(treeOf("preset-fullstack-react", { signalR: true })).toContain(
      "Backend/API/Hubs/AppHub.cs",
    );
    expect(treeOf("preset-fullstack-react")).not.toContain("Backend/API/Hubs");
  });
});
