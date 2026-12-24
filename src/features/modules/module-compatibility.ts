import type { ProjectManifest } from "@/features/stack-builder/capabilities";
import { CLI_MODULES } from "./modules-data";
import type { ModuleCompatibilityStatus, ModuleId } from "./types";

/** The parts of `.fullstack-app.json` that module rules look at. */
export type ModuleHost = Pick<ProjectManifest, "backend" | "frontend"> & {
  modules?: Partial<ProjectManifest["modules"]>;
};

/** Dependencies first, the requested module last. */
export function resolveModuleInstallOrder(id: ModuleId): ModuleId[] {
  const ordered: ModuleId[] = [];
  const visit = (current: ModuleId) => {
    if (ordered.includes(current)) return;
    CLI_MODULES[current].requires.forEach(visit);
    ordered.push(current);
  };
  visit(id);
  return ordered;
}

export function isModuleInstalled(host: ModuleHost, id: ModuleId): boolean {
  const key = id === "rich-text" ? "richText" : id;
  return Boolean(host.modules?.[key]?.enabled);
}

/**
 * Port of `validateModuleCompatibility` in the CLI's module.registry.js. The
 * reasons use the same wording; tests compare both over a matrix of stacks.
 */
export function validateModuleCompatibility(
  id: ModuleId,
  host: ModuleHost,
): ModuleCompatibilityStatus {
  const mod = CLI_MODULES[id];
  const { backend, frontend } = host;
  const incompatible = (reason: string) => ({ compatible: false, reason });

  if (mod.requiresBackend && !backend.enabled) {
    return incompatible(
      `The '${mod.name}' module requires a backend project. The current project is frontend-only.`,
    );
  }
  if (mod.requiresFrontend && !frontend.enabled) {
    return incompatible(
      `The '${mod.name}' module requires a frontend project. The current project is backend-only.`,
    );
  }
  if (mod.requiresEfCore && backend.enabled && backend.orm === "dapper") {
    return incompatible(
      `The '${mod.name}' module requires EF Core persistence. The current project uses Dapper-only data access.`,
    );
  }
  if (
    mod.requiresApiPresentation &&
    backend.enabled &&
    (backend.presentation === "mvc" || backend.presentation === "razor-pages")
  ) {
    return incompatible(
      `The '${mod.name}' module requires a Web API backend presentation (Controllers or Minimal API). The current project uses "${backend.presentation}".`,
    );
  }
  if (
    mod.requiresAngularNgRx &&
    frontend.enabled &&
    frontend.library === "angular" &&
    frontend.state === "none"
  ) {
    return incompatible(
      `The '${mod.name}' module's Angular UI requires NgRx state management. The current project uses Angular with state "none".`,
    );
  }

  for (const dependency of resolveModuleInstallOrder(id)) {
    if (dependency === id || isModuleInstalled(host, dependency)) continue;
    const result = validateModuleCompatibility(dependency, host);
    if (!result.compatible) {
      return incompatible(
        `The '${mod.name}' module depends on '${CLI_MODULES[dependency].name}', which is incompatible: ${result.reason}`,
      );
    }
  }

  return { compatible: true };
}
