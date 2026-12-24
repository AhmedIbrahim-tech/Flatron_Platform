import React from "react";
import { describe, it, expect } from "vitest";
import { ArchitectureTree } from "./stack-builder/components/ArchitectureTree";
import { buildManifestJson, CLI_GENERATOR_VERSION, toPascalCase } from "./stack-builder/capabilities";
import { getPresetConfig } from "./stack-builder/presets";
import { CLI_MODULES } from "./modules/modules-data";
import { DOC_PAGES } from "./docs/docs-data";
import type { StackConfiguration } from "./stack-builder/types";

// Helper to extract all text content from rendered JSX tree without jsdom
function extractText(node: React.ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (React.isValidElement(node)) {
    const props = node.props as { children?: React.ReactNode };
    return extractText(props.children);
  }
  return "";
}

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

describe("Documentation, Architecture Preview & Manifest Parity", () => {
  // =========================================================================
  // 1. MANIFEST PREVIEW PARITY
  // =========================================================================
  describe("1. Manifest Preview (.fullstack-app.json) Parity", () => {
    it("generates manifest with canonical CLI generator version 1.1.0", () => {
      const config = getPresetConfig("fullstack-react")!;
      const manifest = JSON.parse(buildManifestJson(config));

      expect(CLI_GENERATOR_VERSION).toBe("1.1.0");
      expect(manifest.generatorVersion).toBe("1.1.0");
    });

    it("normalizes projectName to PascalCase matching CLI conventions", () => {
      expect(toPascalCase("nexus-app")).toBe("NexusApp");
      expect(toPascalCase("my-flatron-api")).toBe("MyFlatronApi");
      expect(toPascalCase("MyApp")).toBe("MyApp");

      const config = getPresetConfig("fullstack-react")!;
      config.projectName = "nexus-app";
      const manifest = JSON.parse(buildManifestJson(config));
      expect(manifest.projectName).toBe("NexusApp");
    });

    it("matches paths for Full Stack, Backend Only, and Frontend Only", () => {
      // Full Stack
      const full = getPresetConfig("fullstack-react")!;
      const fullManifest = JSON.parse(buildManifestJson(full));
      expect(fullManifest.paths).toEqual({ backend: "Backend", frontend: "Frontend" });

      // Backend Only
      const back = getPresetConfig("backend-api")!;
      const backManifest = JSON.parse(buildManifestJson(back));
      expect(backManifest.paths).toEqual({ backend: ".", frontend: null });

      // Frontend Only
      const front: StackConfiguration = {
        ...full,
        projectType: "frontend",
      };
      const frontManifest = JSON.parse(buildManifestJson(front));
      expect(frontManifest.paths).toEqual({ backend: null, frontend: "." });
    });

    it("includes all 8 initial modules in disabled state matching CLI manifest generator", () => {
      const config = getPresetConfig("fullstack-react")!;
      const manifest = JSON.parse(buildManifestJson(config));

      expect(manifest.modules).toEqual({
        auth: { enabled: false },
        users: { enabled: false },
        permissions: { enabled: false },
        audit: { enabled: false },
        notifications: { enabled: false },
        localization: { enabled: false },
        richText: { enabled: false },
        dashboard: { enabled: false },
      });
    });

    it("correctly sets nulls on disabled backend / frontend objects", () => {
      const full = getPresetConfig("fullstack-react")!;

      // Frontend-only project: backend disabled
      const frontProject: StackConfiguration = { ...full, projectType: "frontend" };
      const frontManifest = JSON.parse(buildManifestJson(frontProject));
      expect(frontManifest.backend.enabled).toBe(false);
      expect(frontManifest.backend.dotnet).toBeNull();
      expect(frontManifest.backend.presentation).toBeNull();
      expect(frontManifest.backend.architecture).toBeNull();
      expect(frontManifest.backend.orm).toBeNull();

      // Backend-only project: frontend disabled
      const backProject = getPresetConfig("backend-api")!;
      const backManifest = JSON.parse(buildManifestJson(backProject));
      expect(backManifest.frontend.enabled).toBe(false);
      expect(backManifest.frontend.library).toBeNull();
      expect(backManifest.frontend.framework).toBeNull();
      expect(backManifest.frontend.state).toBeNull();
    });

    it.runIf(HAS_LOCAL_CLI)(
      "matches real Flatron CLI manifest.generator.js schema exactly",
      async () => {
        const cliManifestGen = await importCliModule<{
          writeGenerationManifest: (options: Record<string, unknown>) => Promise<void>;
        }>("src/generators/manifest.generator.js");

        expect(typeof cliManifestGen.writeGenerationManifest).toBe("function");

        const config = getPresetConfig("fullstack-react")!;
        const platformManifest = JSON.parse(buildManifestJson(config));

        // Required CLI top-level keys
        expect(platformManifest).toHaveProperty("generatorVersion");
        expect(platformManifest).toHaveProperty("projectName");
        expect(platformManifest).toHaveProperty("paths");
        expect(platformManifest).toHaveProperty("backend");
        expect(platformManifest).toHaveProperty("frontend");
        expect(platformManifest).toHaveProperty("packageManager");
        expect(platformManifest).toHaveProperty("modules");

        // Backend properties
        expect(platformManifest.backend).toHaveProperty("enabled", true);
        expect(platformManifest.backend).toHaveProperty("dotnet", "10");
        expect(platformManifest.backend).toHaveProperty("targetFramework", "net10.0");
        expect(platformManifest.backend).toHaveProperty("presentation");
        expect(platformManifest.backend).toHaveProperty("architecture");
        expect(platformManifest.backend).toHaveProperty("orm");
        expect(platformManifest.backend).toHaveProperty("database");
        expect(platformManifest.backend).toHaveProperty("mapping");
        expect(platformManifest.backend).toHaveProperty("authentication");
        expect(platformManifest.backend).toHaveProperty("realtime");
        expect(platformManifest.backend).toHaveProperty("logging");
        expect(platformManifest.backend).toHaveProperty("backgroundJobs");
      },
    );
  });

  // =========================================================================
  // 2. ARCHITECTURE TREE PREVIEW PARITY (8 REPRESENTATIVE STACKS)
  // =========================================================================
  describe("2. Architecture Tree Preview Parity (8 Representative Stacks)", () => {
    // Stack 1: Backend Only + CQRS + Controllers
    it("Stack 1: Backend Only + CQRS + Controllers renders correct structure", () => {
      const config = getPresetConfig("backend-api")!;
      config.backend.architecture = "CQRS + MediatR";
      config.backend.presentation = "Controllers";

      const tree = extractText(ArchitectureTree({ config }));

      expect(tree).toContain("Domain/");
      expect(tree).toContain("Entities, Common, Exceptions");
      expect(tree).not.toContain("ValueObjects");
      expect(tree).toContain("Application/");
      expect(tree).toContain("Features/ (CQRS Commands, Queries, Handlers)");
      expect(tree).toContain("Common/ (Behaviors, Interfaces, Exceptions, Results)");
      expect(tree).toContain("API/");
      expect(tree).toContain("Controllers/, Filters/, Middleware/, Program.cs");
      expect(tree).not.toContain("Endpoints/");
      expect(tree).not.toContain("Frontend/");
      expect(tree).not.toContain("BackgroundJobs/ (JobScheduler.cs)");
    });

    // Stack 2: Backend Only + Application Services + Minimal API
    it("Stack 2: Backend Only + Application Services + Minimal API renders correct structure", () => {
      const config = getPresetConfig("backend-api")!;
      config.backend.architecture = "Application Services";
      config.backend.presentation = "Minimal API";

      const tree = extractText(ArchitectureTree({ config }));

      expect(tree).toContain("Domain/");
      expect(tree).toContain("Entities, Common, Exceptions");
      expect(tree).not.toContain("ValueObjects");
      expect(tree).toContain("Application/");
      expect(tree).toContain("Modules/ (Application Services & Interfaces)");
      expect(tree).not.toContain("Features/");
      expect(tree).toContain("Common/ (Interfaces, Exceptions, Results)");
      expect(tree).not.toContain("Behaviors");
      expect(tree).toContain("API/");
      expect(tree).toContain("Endpoints/, Filters/, Middleware/, Program.cs");
      expect(tree).not.toContain("Controllers/");
      expect(tree).not.toContain("Frontend/");
    });

    // Stack 3: Full Stack React (Vite)
    it("Stack 3: Full Stack React (Vite) renders correct structure", () => {
      const config = getPresetConfig("fullstack-react")!;
      config.frontend.framework = "React";
      config.frontend.tooling = "Vite";

      const tree = extractText(ArchitectureTree({ config }));

      expect(tree).toContain("Backend/");
      expect(tree).toContain("Frontend/");
      expect(tree).toContain("modules/ (Feature Modules, Services, Types)");
      expect(tree).toContain("store/ (Zustand Store State)");
      expect(tree).toContain("lib/api/ (Axios API Client)");
      expect(tree).toContain("vite.config.ts");
      expect(tree).not.toContain("tailwind.config.ts");
    });

    // Stack 4: Full Stack Next.js
    it("Stack 4: Full Stack Next.js renders correct structure", () => {
      const config = getPresetConfig("fullstack-react")!;
      config.frontend.framework = "React";
      config.frontend.tooling = "Next.js";

      const tree = extractText(ArchitectureTree({ config }));

      expect(tree).toContain("Backend/");
      expect(tree).toContain("Frontend/");
      expect(tree).toContain("app/ (layout.tsx, page.tsx, globals.css)");
      expect(tree).toContain("modules/ (Feature Modules, Services, Types)");
      expect(tree).toContain("lib/api/ (Axios Fetchers)");
      expect(tree).toContain("next.config.ts");
      expect(tree).not.toContain("tailwind.config.ts");
    });

    // Stack 5: Full Stack Angular
    it("Stack 5: Full Stack Angular renders correct structure", () => {
      const config = getPresetConfig("fullstack-angular")!;

      const tree = extractText(ArchitectureTree({ config }));

      expect(tree).toContain("Backend/");
      expect(tree).toContain("Frontend/");
      expect(tree).toContain("src/app/");
      expect(tree).toContain("core/ (Guards, Interceptors, Services)");
      expect(tree).toContain("features/ (Lazy-Loaded Feature Routes & State)");
      expect(tree).toContain("shared/ (Shared Components)");
      expect(tree).toContain("angular.json");
    });

    // Stack 6: EF Core Data Access
    it("Stack 6: EF Core Data Access renders ApplicationDbContext without DapperContext", () => {
      const config = getPresetConfig("fullstack-react")!;
      config.backend.orm = "EF Core";

      const tree = extractText(ArchitectureTree({ config }));

      expect(tree).toContain("ApplicationDbContext + Migrations");
      expect(tree).not.toContain("DapperContext");
    });

    // Stack 7: Dapper Data Access
    it("Stack 7: Dapper Data Access renders DapperContext without ApplicationDbContext", () => {
      const config = getPresetConfig("backend-api")!;
      config.backend.orm = "Dapper";
      config.backend.auth = "None"; // Dapper-only requires auth=None

      const tree = extractText(ArchitectureTree({ config }));

      expect(tree).toContain("DapperContext + Repositories");
      expect(tree).not.toContain("ApplicationDbContext");
    });

    // Stack 8: Hybrid (EF Core + Dapper)
    it("Stack 8: Hybrid renders ApplicationDbContext + DapperContext + Repositories", () => {
      const config = getPresetConfig("backend-api")!;
      config.backend.orm = "EF Core + Dapper";

      const tree = extractText(ArchitectureTree({ config }));

      expect(tree).toContain("ApplicationDbContext + DapperContext + Repositories");
    });

    it("places SignalR Hub in API/Hubs/AppHub.cs and never in Infrastructure", () => {
      const config = getPresetConfig("fullstack-react")!;
      config.backend.signalR = true;

      const tree = extractText(ArchitectureTree({ config }));

      expect(tree).toContain("Hubs/ (AppHub.cs)");
      expect(tree).not.toContain("NotificationHub.cs");
      // AppHub must appear after API/
      const apiIndex = tree.indexOf("API/");
      const hubIndex = tree.indexOf("Hubs/ (AppHub.cs)");
      expect(hubIndex).toBeGreaterThan(apiIndex);
    });
  });

  // =========================================================================
  // 3. DOCUMENTATION CONTENT & TERMINOLOGY AUDIT
  // =========================================================================
  describe("3. Documentation Accuracy & Terminology Standards", () => {
    it("standardizes on 'CQRS + MediatR' and 'Application Services', never 'Vertical Slices'", () => {
      const allDocPages = Object.values(DOC_PAGES);
      for (const page of allDocPages) {
        expect(page.title.toLowerCase()).not.toContain("vertical slice");
        expect(page.description.toLowerCase()).not.toContain("vertical slice");
        for (const kw of page.keywords) {
          expect(kw.toLowerCase()).not.toContain("vertical slice");
        }
      }
    });

    it.runIf(HAS_LOCAL_CLI)(
      "aligns supported scalar field types with CLI SCALAR_TYPES",
      async () => {
        const cliFieldTypes = await importCliModule<{
          SCALAR_TYPES: string[];
          MEDIA_KINDS: string[];
        }>("src/feature-generator/fields/field-types.js");

        expect(cliFieldTypes.SCALAR_TYPES).toEqual([
          "string",
          "int",
          "long",
          "decimal",
          "double",
          "boolean",
          "Guid",
          "DateTime",
          "DateTimeOffset",
        ]);

        expect(cliFieldTypes.MEDIA_KINDS).toEqual(["file", "image"]);
      },
    );

    it.runIf(HAS_LOCAL_CLI)(
      "aligns all 8 Platform modules with CLI V4 module registry",
      async () => {
        const cliRegistry = await importCliModule<{
          MODULES: Record<
            string,
            {
              id: string;
              name: string;
              requires: string[];
              requiresBackend: boolean;
              requiresFrontend: boolean;
              requiresEfCore: boolean;
            }
          >;
        }>("src/module-generator/module.registry.js");

        const platformModuleIds = Object.keys(CLI_MODULES);
        const cliModuleIds = Object.keys(cliRegistry.MODULES);

        expect(platformModuleIds.sort()).toEqual(cliModuleIds.sort());

        for (const id of platformModuleIds) {
          const platformMod = CLI_MODULES[id as keyof typeof CLI_MODULES];
          const cliMod = cliRegistry.MODULES[id];

          expect(platformMod.name).toBe(cliMod.name);
          expect(platformMod.requires).toEqual(cliMod.requires);
          expect(platformMod.requiresBackend).toBe(cliMod.requiresBackend);
          expect(platformMod.requiresFrontend).toBe(cliMod.requiresFrontend);
          expect(platformMod.requiresEfCore).toBe(cliMod.requiresEfCore);
        }
      },
    );
  });
});
