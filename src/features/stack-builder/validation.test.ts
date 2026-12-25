import { describe, it, expect } from "vitest";
import {
  validateFrontendStack,
  validateBackendStack,
  reconcileFrontendOnFrameworkChange,
  reconcileStack,
} from "./capabilities";
import { STACK_PRESETS } from "./presets";
import type { FrontendConfiguration, BackendConfiguration } from "./types";

describe("Frontend & Backend Compatibility Rules", () => {
  describe("Frontend Validation Rules", () => {
    it("1. React + Next + Zustand + Material UI => valid", () => {
      const config: FrontendConfiguration = {
        framework: "React",
        tooling: "Next.js",
        state: "Zustand",
        httpClient: "Axios",
        forms: "React Hook Form + Zod",
        ui: "Material UI",
        styling: "Tailwind CSS",
        language: "TypeScript",
        includeI18n: true,
        includeSonner: true,
      };

      const result = validateFrontendStack(config);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("2. Angular + Angular CLI + NgRx + None => valid", () => {
      const config: FrontendConfiguration = {
        framework: "Angular",
        tooling: "Angular CLI",
        state: "NgRx",
        httpClient: "Angular Http",
        forms: "Angular Reactive Forms",
        ui: "None",
        styling: "Tailwind CSS",
        language: "TypeScript",
        includeI18n: true,
        includeSonner: true,
      };

      const result = validateFrontendStack(config);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("3. Angular + Next.js => invalid", () => {
      const config: FrontendConfiguration = {
        framework: "Angular",
        tooling: "Next.js" as unknown as FrontendConfiguration["tooling"],
        state: "NgRx",
        httpClient: "Angular Http",
        forms: "Angular Reactive Forms",
        ui: "None",
        styling: "Tailwind CSS",
        language: "TypeScript",
        includeI18n: true,
        includeSonner: true,
      };

      const result = validateFrontendStack(config);
      expect(result.isValid).toBe(false);
      expect(result.errors.some((e) => e.includes("Tooling 'Next.js' is not supported for Angular"))).toBe(true);
    });

    it("4. Angular + Zustand => invalid", () => {
      const config: FrontendConfiguration = {
        framework: "Angular",
        tooling: "Angular CLI",
        state: "Zustand" as unknown as FrontendConfiguration["state"],
        httpClient: "Angular Http",
        forms: "Angular Reactive Forms",
        ui: "None",
        styling: "Tailwind CSS",
        language: "TypeScript",
        includeI18n: true,
        includeSonner: true,
      };

      const result = validateFrontendStack(config);
      expect(result.isValid).toBe(false);
      expect(result.errors.some((e) => e.includes("State library 'Zustand' is not supported for Angular"))).toBe(true);
    });

    it("5. shadcn/ui needs Tailwind CSS; Angular has no component libraries", () => {
      const reactShadcn: FrontendConfiguration = {
        framework: "React",
        tooling: "Vite",
        state: "Zustand",
        httpClient: "Axios",
        forms: "React Hook Form + Zod",
        ui: "shadcn/ui",
        styling: "Tailwind CSS",
        language: "TypeScript",
        includeI18n: true,
        includeSonner: true,
      };
      expect(validateFrontendStack(reactShadcn).isValid).toBe(true);
      const shadcnBootstrap = validateFrontendStack({
        ...reactShadcn,
        styling: "Bootstrap",
      });
      expect(shadcnBootstrap.isValid).toBe(false);
      expect(shadcnBootstrap.errors.some((e) => e.includes("requires Tailwind CSS"))).toBe(true);

      const angularMaterial: FrontendConfiguration = {
        framework: "Angular",
        tooling: "Angular CLI",
        state: "NgRx",
        httpClient: "Angular Http",
        forms: "Angular Reactive Forms",
        ui: "Angular Material",
        styling: "Tailwind CSS",
        language: "TypeScript",
        includeI18n: true,
        includeSonner: false,
      };
      const angularMatResult = validateFrontendStack(angularMaterial);
      expect(angularMatResult.isValid).toBe(false);
      expect(angularMatResult.errors.some((e) => e.includes("not supported yet"))).toBe(true);

      const angularZorro: FrontendConfiguration = {
        ...angularMaterial,
        ui: "Ant Design Angular",
      };
      const angularZorroResult = validateFrontendStack(angularZorro);
      expect(angularZorroResult.isValid).toBe(false);
      expect(angularZorroResult.errors.some((e) => e.includes("not supported yet"))).toBe(true);
    });

    it("should allow 'None' as state management for both React and Angular", () => {
      const reactNoState: FrontendConfiguration = {
        framework: "React",
        tooling: "Vite",
        state: "None",
        httpClient: "Axios",
        forms: "None",
        ui: "Material UI",
        styling: "Tailwind CSS",
        language: "TypeScript",
        includeI18n: false,
        includeSonner: true,
      };
      expect(validateFrontendStack(reactNoState).isValid).toBe(true);

      const angularNoState: FrontendConfiguration = {
        framework: "Angular",
        tooling: "Angular CLI",
        state: "None",
        httpClient: "Angular Http",
        forms: "Angular Reactive Forms",
        ui: "None",
        styling: "Bootstrap",
        language: "TypeScript",
        includeI18n: false,
        includeSonner: false,
      };
      expect(validateFrontendStack(angularNoState).isValid).toBe(true);
      expect(
        validateFrontendStack({ ...angularNoState, forms: "None" }).isValid,
      ).toBe(false);
    });
  });

  describe("Backend Validation Rules", () => {
    it("should reject Identity with Dapper-only", () => {
      const backendConfig: BackendConfiguration = {
        framework: "dotnet",
        dotnetVersion: "10",
        presentation: "Controllers",
        architecture: "CQRS + MediatR",
        orm: "Dapper",
        database: "PostgreSQL",
        auth: "Identity + JWT",
        mapping: "AutoMapper",
        signalR: false,
        hangfire: false,
      };

      const result = validateBackendStack(backendConfig);
      expect(result.isValid).toBe(false);
      expect(result.errors.some((e) => e.includes("Identity store requires EF Core"))).toBe(true);
    });

    it("should allow EF Core + Dapper (Hybrid) with Identity", () => {
      const backendConfig: BackendConfiguration = {
        framework: "dotnet",
        dotnetVersion: "10",
        presentation: "Controllers",
        architecture: "CQRS + MediatR",
        orm: "EF Core + Dapper",
        database: "PostgreSQL",
        auth: "Identity + JWT",
        mapping: "AutoMapper",
        signalR: true,
        hangfire: false,
      };

      const result = validateBackendStack(backendConfig);
      expect(result.isValid).toBe(true);
    });

    it("limits SignalR to Web API projects", () => {
      const base = STACK_PRESETS["backend-api"].config;
      const backend: BackendConfiguration = { ...base.backend, auth: "None", signalR: true };

      for (const presentation of ["Controllers", "Minimal API"] as const) {
        expect(validateBackendStack({ ...backend, presentation }).isValid).toBe(true);
      }
      for (const presentation of ["MVC", "Razor Pages"] as const) {
        const config = { ...base, backend: { ...backend, presentation } };
        expect(validateBackendStack(config.backend).errors.join()).toMatch(/SignalR/);

        const { config: next, adjustments } = reconcileStack(config);
        expect(next.backend).toMatchObject({ presentation, signalR: false });
        expect(adjustments).toEqual(["SignalR -> Off (Web API projects only)"]);
      }
    });

    it("should reject JWT auth on MVC / Razor pages", () => {
      const backendConfig: BackendConfiguration = {
        framework: "dotnet",
        dotnetVersion: "10",
        presentation: "MVC",
        architecture: "Application Services",
        orm: "EF Core",
        database: "SQL Server",
        auth: "Identity + JWT",
        mapping: "Manual Mapping",
        signalR: false,
        hangfire: false,
      };

      const result = validateBackendStack(backendConfig);
      expect(result.isValid).toBe(false);
      expect(result.errors.some((e) => e.includes("Cookie authentication instead of JWT"))).toBe(true);
    });
  });

  describe("Automatic Adjustment on Framework Switch", () => {
    it("should adjust incompatible React options when switching to Angular", () => {
      const reactConfig: FrontendConfiguration = {
        framework: "React",
        tooling: "Next.js",
        state: "Zustand",
        httpClient: "Axios",
        forms: "React Hook Form + Zod",
        ui: "Material UI",
        styling: "Tailwind CSS",
        language: "TypeScript",
        includeI18n: true,
        includeSonner: true,
      };

      const { reconciled, changed, adjustments } = reconcileFrontendOnFrameworkChange(
        reactConfig,
        "Angular",
      );

      expect(changed).toBe(true);
      expect(reconciled.framework).toBe("Angular");
      expect(reconciled.tooling).toBe("Angular CLI");
      expect(reconciled.state).toBe("NgRx");
      expect(reconciled.ui).toBe("None");
      expect(adjustments.length).toBeGreaterThanOrEqual(3);

      const validation = validateFrontendStack(reconciled);
      expect(validation.isValid).toBe(true);
    });
  });
});
