import type { ModuleDefinition } from "./types";

export function getModuleRequirements(module: ModuleDefinition): string[] {
  return [
    module.requiresBackend && ".NET backend",
    module.requiresFrontend && "Frontend project",
    module.requiresEfCore && "EF Core or EF Core + Dapper",
    module.requiresApiPresentation && "Controllers or Minimal API",
    module.requiresAngularNgRx && "NgRx, when the frontend is Angular",
  ].filter((requirement): requirement is string => Boolean(requirement));
}
