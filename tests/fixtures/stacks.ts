import { getPresetConfig, STACK_PRESETS } from "@/features/stack-builder/presets";
import type {
  BackendConfiguration,
  FrontendConfiguration,
  ProjectType,
  StackConfiguration,
} from "@/features/stack-builder/types";

const BASE = STACK_PRESETS["fullstack-react"].config;
const ANGULAR = STACK_PRESETS["fullstack-angular"].config.frontend;

function stack(
  projectType: ProjectType,
  backend: Partial<BackendConfiguration> = {},
  frontend: Partial<FrontendConfiguration> = {},
): StackConfiguration {
  return {
    ...BASE,
    projectType,
    backend: { ...BASE.backend, ...backend },
    frontend: { ...BASE.frontend, ...frontend },
  };
}

const presets = Object.fromEntries(
  Object.keys(STACK_PRESETS).map((id) => [
    `preset-${id}`,
    { ...getPresetConfig(id)!, projectName: "nexus-app" },
  ]),
);

/**
 * Stacks generated with the real CLI by `npm run fixtures:capture`. Together
 * they use every value of every option at least once.
 */
export const FIXTURE_STACKS: Record<string, StackConfiguration> = {
  ...presets,
  "fullstack-next-javascript-shadcn": stack(
    "fullstack",
    { presentation: "Minimal API", database: "PostgreSQL", signalR: true },
    {
      tooling: "Next.js",
      language: "JavaScript",
      state: "Zustand",
      ui: "shadcn/ui",
    },
  ),
  "fullstack-dapper-localization": stack(
    "fullstack",
    { orm: "Dapper", auth: "None", database: "SQLite" },
    { tooling: "Vite", state: "Redux Toolkit", ui: "Material UI" },
  ),
  "fullstack-angular-no-state": stack(
    "fullstack",
    {
      architecture: "Application Services",
      auth: "None",
      mapping: "AutoMapper",
      hangfire: true,
      signalR: true,
    },
    { ...ANGULAR, state: "None", styling: "Bootstrap", includeI18n: false },
  ),
  "fullstack-cookies-no-state": stack(
    "fullstack",
    { auth: "Identity + Cookies", swagger: false },
    { state: "None", httpClient: "Fetch", ui: "Ant Design" },
  ),
  "backend-mvc": stack("backend", {
    presentation: "MVC",
    auth: "Identity + Cookies",
    logging: "Built-in ILogger",
  }),
  "backend-razor-pages": stack("backend", {
    presentation: "Razor Pages",
    architecture: "Application Services",
    auth: "None",
    database: "SQLite",
  }),
  "backend-dapper-services": stack("backend", {
    presentation: "Minimal API",
    architecture: "Application Services",
    orm: "Dapper",
    auth: "None",
    database: "PostgreSQL",
    swagger: false,
    healthChecks: false,
  }),
  "frontend-vite-javascript": stack(
    "frontend",
    {},
    {
      language: "JavaScript",
      styling: "Bootstrap",
      state: "None",
      httpClient: "Fetch",
      forms: "None",
      includeI18n: false,
    },
  ),
  "frontend-next-no-state": stack(
    "frontend",
    {},
    { tooling: "Next.js", state: "None", includeI18n: false },
  ),
  "frontend-angular": stack("frontend", {}, ANGULAR),
};
