import type {
  ProjectType,
  BackendPresentation,
  BackendArchitecture,
  BackendOrm,
  BackendDatabase,
  BackendAuth,
  BackendMapping,
  BackendLogging,
  FrontendFramework,
  FrontendTooling,
  FrontendLanguage,
  FrontendStyling,
  FrontendState,
  FrontendHttpClient,
  FrontendForms,
  FrontendUi,
  PackageManager,
  StackConfiguration,
  ValidationResult,
  FrontendConfiguration,
  BackendConfiguration,
} from "./types";
import type { PresetDefinition } from "./presets";
import { validateModuleCompatibility } from "@/features/modules/module-compatibility";

export interface OptionDefinition<T> {
  value: T;
  label: string;
  shortLabel?: string;
  description: string;
  getDisabledState?: (config: StackConfiguration) => {
    disabled: boolean;
    reason?: string;
    badge?: string;
  };
}

const WINDOWS_RESERVED_NAMES = new Set([
  "CON",
  "PRN",
  "AUX",
  "NUL",
  "COM1",
  "COM2",
  "COM3",
  "COM4",
  "COM5",
  "COM6",
  "COM7",
  "COM8",
  "COM9",
  "LPT1",
  "LPT2",
  "LPT3",
  "LPT4",
  "LPT5",
  "LPT6",
  "LPT7",
  "LPT8",
  "LPT9",
]);

const PROJECT_UNSAFE_CHARS = /[<>:"|?*]/;
const PROJECT_PATH_SEPARATORS = /[\\/]/;
const PROJECT_TRAVERSAL = /(^|[\\/])\.\.([\\/]|$)/;
const PROJECT_VALID_FOLDER = /^[A-Za-z][A-Za-z0-9._-]*$/;
const PROJECT_VALID_CSHARP = /^[A-Za-z_][A-Za-z0-9]*$/;
const PROJECT_NON_ALNUM = /[^A-Za-z0-9]+/g;

function hasAsciiControlChar(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    if (value.charCodeAt(i) <= 0x1f) {
      return true;
    }
  }
  return false;
}

function toProjectPascalCase(input: string): string {
  const parts = input
    .trim()
    .replace(PROJECT_NON_ALNUM, " ")
    .split(" ")
    .filter(Boolean);

  if (parts.length === 0) {
    return "";
  }

  return parts
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

/**
 * Validates project name identically to flatron CLI src/utils/validation.js.
 */
export function validateProjectName(value: unknown): ValidationResult {
  if (typeof value !== "string") {
    return { isValid: false, errors: ["Project name is required."] };
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return { isValid: false, errors: ["Project name cannot be empty."] };
  }

  if (trimmed.length > 100) {
    return {
      isValid: false,
      errors: ["Project name is too long (max 100 characters)."],
    };
  }

  if (PROJECT_PATH_SEPARATORS.test(trimmed) || /^[A-Za-z]:/.test(trimmed)) {
    return {
      isValid: false,
      errors: ["Project name cannot contain path separators or be an absolute path."],
    };
  }

  if (PROJECT_TRAVERSAL.test(trimmed) || trimmed.includes("..")) {
    return {
      isValid: false,
      errors: ["Project name cannot contain path traversal segments."],
    };
  }

  if (
    PROJECT_UNSAFE_CHARS.test(trimmed) ||
    hasAsciiControlChar(trimmed) ||
    trimmed.includes(" ")
  ) {
    return {
      isValid: false,
      errors: [
        "Project name contains unsupported symbols. Use letters, numbers, hyphen, underscore, or dot.",
      ],
    };
  }

  if (trimmed.endsWith(".") || trimmed.endsWith(" ") || trimmed.startsWith(".")) {
    return {
      isValid: false,
      errors: ["Project name cannot start with a dot or end with a dot or space."],
    };
  }

  const base = trimmed.split(".")[0] ?? trimmed;
  if (WINDOWS_RESERVED_NAMES.has(base.toUpperCase())) {
    return {
      isValid: false,
      errors: [`Project name "${trimmed}" is a reserved filesystem name.`],
    };
  }

  if (!PROJECT_VALID_FOLDER.test(trimmed)) {
    return {
      isValid: false,
      errors: [
        "Project name must start with a letter and contain only letters, numbers, hyphen, underscore, or dot.",
      ],
    };
  }

  const pascalName = toProjectPascalCase(trimmed);
  if (!pascalName || !PROJECT_VALID_CSHARP.test(pascalName)) {
    return {
      isValid: false,
      errors: [
        "Project name must produce a valid .NET identifier (start with a letter, then letters or numbers).",
      ],
    };
  }

  return { isValid: true, errors: [] };
}

/** Same wording as the CLI, so both products explain the rule identically. */
export const ANGULAR_AUTH_REQUIRES_NGRX =
  "Angular authentication requires NgRx. Use NgRx state, or set authentication to None to keep state None.";

/**
 * The generated Angular auth client is built on NgRx, so an authenticated
 * Full Stack Angular project cannot go without a store.
 */
export function requiresAngularNgRx(config: StackConfiguration): boolean {
  return (
    config.projectType === "fullstack" &&
    config.frontend.framework === "Angular" &&
    config.backend.auth !== "None"
  );
}

// ---------------------------------------------------------
// 1. PROJECT CAPABILITIES
// ---------------------------------------------------------
export const PROJECT_MODES: OptionDefinition<ProjectType>[] = [
  {
    value: "fullstack",
    label: "Full Stack",
    shortLabel: "Full Stack",
    description: ".NET 10 Web API + Modern Frontend client",
  },
  {
    value: "backend",
    label: "Backend Only",
    shortLabel: "Backend",
    description: "ASP.NET Core Clean Architecture solution",
  },
  {
    value: "frontend",
    label: "Frontend Only",
    shortLabel: "Frontend",
    description: "Standalone React or Angular client application",
  },
];

export const PACKAGE_MANAGERS: OptionDefinition<PackageManager>[] = [
  { value: "npm", label: "npm", description: "Node package manager (default)" },
  { value: "pnpm", label: "pnpm", description: "Fast, disk space efficient" },
  { value: "yarn", label: "Yarn", description: "Yarn classic / modern" },
];

// ---------------------------------------------------------
// 2. BACKEND CAPABILITIES
// ---------------------------------------------------------
export const BACKEND_PRESENTATIONS: OptionDefinition<BackendPresentation>[] = [
  {
    value: "Controllers",
    label: "Controllers",
    shortLabel: "Controllers",
    description: "ASP.NET Core Web API Controllers",
  },
  {
    value: "Minimal API",
    label: "Minimal API",
    shortLabel: "Minimal API",
    description: "Fast, endpoint-based API routes",
  },
  {
    value: "MVC",
    label: "MVC",
    shortLabel: "MVC",
    description: "Model-View-Controller with Razor Views",
    getDisabledState: (config) =>
      config.projectType === "fullstack"
        ? {
            disabled: true,
            reason: "Full Stack SPA mode does not support server-rendered MVC presentation.",
          }
        : { disabled: false },
  },
  {
    value: "Razor Pages",
    label: "Razor Pages",
    shortLabel: "Razor Pages",
    description: "Page-focused server-rendered UI",
    getDisabledState: (config) =>
      config.projectType === "fullstack"
        ? {
            disabled: true,
            reason: "Full Stack SPA mode does not support Razor Pages presentation.",
          }
        : { disabled: false },
  },
];

export const BACKEND_ARCHITECTURES: OptionDefinition<BackendArchitecture>[] = [
  {
    value: "CQRS + MediatR",
    label: "CQRS + MediatR",
    shortLabel: "CQRS",
    description: "Features with isolated Commands, Queries & Handlers",
  },
  {
    value: "Application Services",
    label: "Application Services",
    shortLabel: "Services",
    description: "Modular application service interfaces & implementations",
  },
];

export const BACKEND_ORMS: OptionDefinition<BackendOrm>[] = [
  {
    value: "EF Core",
    label: "EF Core",
    shortLabel: "EF Core",
    description: "Entity Framework Core with Migrations",
  },
  {
    value: "Dapper",
    label: "Dapper",
    shortLabel: "Dapper",
    description: "High-performance micro-ORM with SQL queries",
  },
  {
    value: "EF Core + Dapper",
    label: "EF Core + Dapper (Hybrid)",
    shortLabel: "Hybrid",
    description: "EF Core for writes/migrations & Dapper for fast reads",
  },
];

export const BACKEND_DATABASES: OptionDefinition<BackendDatabase>[] = [
  {
    value: "SQL Server",
    label: "SQL Server",
    shortLabel: "SQL Server",
    description: "Microsoft SQL Server database engine",
  },
  {
    value: "PostgreSQL",
    label: "PostgreSQL",
    shortLabel: "Postgres",
    description: "Npgsql open-source relational database",
  },
  {
    value: "SQLite",
    label: "SQLite",
    shortLabel: "SQLite",
    description: "Zero-configuration embedded file database",
  },
];

export const BACKEND_AUTHS: OptionDefinition<BackendAuth>[] = [
  {
    value: "Identity + JWT",
    label: "Identity + JWT",
    shortLabel: "Identity + JWT",
    description: "ASP.NET Identity user store with JWT Bearer tokens",
    getDisabledState: (config) => {
      if (config.backend.orm === "Dapper") {
        return {
          disabled: true,
          reason: "Dapper-only cannot be combined with ASP.NET Identity. Use EF Core, Hybrid, or select None.",
        };
      }
      if (
        config.backend.presentation === "MVC" ||
        config.backend.presentation === "Razor Pages"
      ) {
        return {
          disabled: true,
          reason: "Server-rendered MVC/Razor apps use Cookie authentication",
        };
      }
      return { disabled: false };
    },
  },
  {
    value: "Identity + Cookies",
    label: "Identity + Cookies",
    shortLabel: "Identity + Cookies",
    description: "ASP.NET Identity with Cookie session management",
    getDisabledState: (config) => {
      if (config.backend.orm === "Dapper") {
        return {
          disabled: true,
          reason: "Dapper-only cannot be combined with ASP.NET Identity. Use EF Core, Hybrid, or select None.",
        };
      }
      return { disabled: false };
    },
  },
  {
    value: "None",
    label: "None",
    shortLabel: "None",
    description: "Public access without authentication layer",
  },
];

export const BACKEND_MAPPINGS: OptionDefinition<BackendMapping>[] = [
  {
    value: "AutoMapper",
    label: "AutoMapper",
    shortLabel: "AutoMapper",
    description: "Automated profile-based object mapping",
  },
  {
    value: "Manual Mapping",
    label: "Manual Mapping",
    shortLabel: "Manual",
    description: "Zero-dependency static C# extension methods",
  },
];

export const BACKEND_LOGGINGS: OptionDefinition<BackendLogging>[] = [
  {
    value: "Serilog",
    label: "Serilog",
    shortLabel: "Serilog",
    description: "Structured JSON logging with Serilog sinks (default)",
  },
  {
    value: "Built-in ILogger",
    label: "Built-in ILogger",
    shortLabel: "ILogger",
    description: "Standard Microsoft.Extensions.Logging provider",
  },
];

// ---------------------------------------------------------
// 3. FRONTEND CAPABILITIES
// ---------------------------------------------------------
export const FRONTEND_FRAMEWORKS: OptionDefinition<FrontendFramework>[] = [
  {
    value: "React",
    label: "React 19",
    shortLabel: "React",
    description: "Modern component-driven UI with React 19",
  },
  {
    value: "Angular",
    label: "Angular",
    shortLabel: "Angular",
    description: "Enterprise standalone Angular CLI architecture",
  },
];

export const FRONTEND_TOOLINGS: OptionDefinition<FrontendTooling>[] = [
  {
    value: "Vite",
    label: "Vite",
    shortLabel: "Vite",
    description: "Next-generation frontend tooling with instant HMR",
    getDisabledState: (config) =>
      config.frontend.framework !== "React"
        ? { disabled: true, reason: "Vite is configured for React" }
        : { disabled: false },
  },
  {
    value: "Next.js",
    label: "Next.js",
    shortLabel: "Next.js",
    description: "Full-stack React framework with App Router",
    getDisabledState: (config) =>
      config.frontend.framework !== "React"
        ? { disabled: true, reason: "Next.js is a React framework" }
        : { disabled: false },
  },
  {
    value: "Angular CLI",
    label: "Angular CLI",
    shortLabel: "Angular CLI",
    description: "Official Angular CLI build and development tool",
    getDisabledState: (config) =>
      config.frontend.framework !== "Angular"
        ? { disabled: true, reason: "Angular CLI is only for Angular" }
        : { disabled: false },
  },
];

export const FRONTEND_LANGUAGES: OptionDefinition<FrontendLanguage>[] = [
  {
    value: "TypeScript",
    label: "TypeScript",
    shortLabel: "TypeScript",
    description: "Strict static typing with modern ECMAScript",
  },
  {
    value: "JavaScript",
    label: "JavaScript",
    shortLabel: "JavaScript",
    description: "Standard ES module JavaScript",
    getDisabledState: (config) => {
      if (config.frontend.framework === "Angular") {
        return { disabled: true, reason: "Angular requires TypeScript" };
      }
      return { disabled: false };
    },
  },
];

export const FRONTEND_STYLINGS: OptionDefinition<FrontendStyling>[] = [
  {
    value: "Tailwind CSS",
    label: "Tailwind CSS",
    shortLabel: "Tailwind",
    description: "Utility-first modern CSS design system",
  },
  {
    value: "Bootstrap",
    label: "Bootstrap 5",
    shortLabel: "Bootstrap",
    description: "Responsive component framework and grid",
  },
];

export const FRONTEND_STATES: OptionDefinition<FrontendState>[] = [
  {
    value: "Zustand",
    label: "Zustand",
    shortLabel: "Zustand",
    description: "Small, fast and scalable bearbones state-management",
    getDisabledState: (config) =>
      config.frontend.framework !== "React"
        ? { disabled: true, reason: "Zustand is a React state library" }
        : { disabled: false },
  },
  {
    value: "Redux Toolkit",
    label: "Redux Toolkit",
    shortLabel: "Redux",
    description: "Standard approach for writing Redux logic",
    getDisabledState: (config) =>
      config.frontend.framework !== "React"
        ? { disabled: true, reason: "Redux Toolkit is for React" }
        : { disabled: false },
  },
  {
    value: "NgRx",
    label: "NgRx",
    shortLabel: "NgRx",
    description: "Reactive state management for Angular",
    getDisabledState: (config) =>
      config.frontend.framework !== "Angular"
        ? { disabled: true, reason: "NgRx is only for Angular" }
        : { disabled: false },
  },
  {
    value: "None",
    label: "None",
    shortLabel: "None",
    description: "Local component state without global store",
    getDisabledState: (config) =>
      requiresAngularNgRx(config)
        ? { disabled: true, reason: ANGULAR_AUTH_REQUIRES_NGRX }
        : { disabled: false },
  },
];

export const FRONTEND_HTTP_CLIENTS: OptionDefinition<FrontendHttpClient>[] = [
  {
    value: "Axios",
    label: "Axios",
    shortLabel: "Axios",
    description: "Promise-based HTTP client with interceptors",
    getDisabledState: (config) =>
      config.frontend.framework !== "React"
        ? {
            disabled: true,
            reason: "Axios is for React (Angular uses Angular Http)",
          }
        : { disabled: false },
  },
  {
    value: "Fetch",
    label: "Fetch API",
    shortLabel: "Fetch",
    description: "Native browser fetch wrapper with type safety",
    getDisabledState: (config) =>
      config.frontend.framework !== "React"
        ? {
            disabled: true,
            reason: "Fetch is for React (Angular uses Angular Http)",
          }
        : { disabled: false },
  },
  {
    value: "Angular Http",
    label: "Angular Http",
    shortLabel: "HttpClient",
    description: "Built-in HttpClient with RxJS Observables",
    getDisabledState: (config) =>
      config.frontend.framework !== "Angular"
        ? { disabled: true, reason: "Angular Http is only for Angular" }
        : { disabled: false },
  },
];

export const FRONTEND_FORMS: OptionDefinition<FrontendForms>[] = [
  {
    value: "React Hook Form + Zod",
    label: "RHF + Zod",
    shortLabel: "RHF + Zod",
    description: "Performant, flexible form validation with Zod schemas",
    getDisabledState: (config) =>
      config.frontend.framework !== "React"
        ? {
            disabled: true,
            reason: "React Hook Form is only supported on React",
          }
        : { disabled: false },
  },
  {
    value: "Angular Reactive Forms",
    label: "Reactive Forms",
    shortLabel: "Reactive Forms",
    description: "Model-driven form handling with FormBuilder & Validators",
    getDisabledState: (config) =>
      config.frontend.framework !== "Angular"
        ? {
            disabled: true,
            reason: "Reactive Forms is only supported on Angular",
          }
        : { disabled: false },
  },
  {
    value: "None",
    label: "None",
    shortLabel: "None",
    description: "Standard HTML form inputs without validation library",
    getDisabledState: (config) =>
      config.frontend.framework === "Angular"
        ? {
            disabled: true,
            reason: "Angular projects always use Reactive Forms",
          }
        : { disabled: false },
  },
];

export const FRONTEND_UIS: OptionDefinition<FrontendUi>[] = [
  {
    value: "Material UI",
    label: "Material UI",
    shortLabel: "MUI",
    description: "Google Material Design components for React",
    getDisabledState: (config) =>
      config.frontend.framework !== "React"
        ? { disabled: true, reason: "Material UI (MUI) is only for React" }
        : { disabled: false },
  },
  {
    value: "Ant Design",
    label: "Ant Design",
    shortLabel: "Ant Design",
    description: "Enterprise-class UI design language for React",
    getDisabledState: (config) =>
      config.frontend.framework !== "React"
        ? { disabled: true, reason: "Ant Design is only for React" }
        : { disabled: false },
  },
  {
    value: "None",
    label: "None",
    shortLabel: "None",
    description: "Custom CSS / components without library dependency",
  },
  {
    value: "shadcn/ui",
    label: "shadcn/ui",
    shortLabel: "shadcn/ui",
    description: "Accessible Radix UI components with Tailwind CSS",
    getDisabledState: (config) => {
      if (config.frontend.framework !== "React") {
        return { disabled: true, reason: "shadcn/ui is only for React" };
      }
      if (config.frontend.styling !== "Tailwind CSS") {
        return { disabled: true, reason: "shadcn/ui requires Tailwind CSS" };
      }
      return { disabled: false };
    },
  },
  {
    value: "Angular Material",
    label: "Angular Material",
    shortLabel: "Angular Material",
    description: "Official Material Design components for Angular",
    getDisabledState: () => ({
      disabled: true,
      badge: "Not supported yet",
      reason: "Not supported yet — Flatron CLI does not scaffold Angular Material.",
    }),
  },
  {
    value: "Ant Design Angular",
    label: "NG-ZORRO",
    shortLabel: "NG-ZORRO",
    description: "Ant Design library implementation for Angular",
    getDisabledState: () => ({
      disabled: true,
      badge: "Not supported yet",
      reason: "Not supported yet — Flatron CLI does not scaffold NG-ZORRO.",
    }),
  },
];

// ---------------------------------------------------------
// 4. DETERMINISTIC RECONCILIATION ENGINE
// ---------------------------------------------------------

/**
 * Normalizes frontend configuration when switching between React and Angular.
 * Eliminates cross-framework pollution completely.
 */
export function reconcileFrontendOnFrameworkChange(
  current: FrontendConfiguration,
  targetFramework: FrontendFramework,
): {
  reconciled: FrontendConfiguration;
  changed: boolean;
  adjustments: string[];
} {
  const adjustments: string[] = [];
  const next: FrontendConfiguration = {
    ...current,
    framework: targetFramework,
  };

  if (targetFramework === "Angular") {
    if (next.tooling !== "Angular CLI") {
      next.tooling = "Angular CLI";
      adjustments.push("Tooling -> Angular CLI");
    }
    if (next.language !== "TypeScript") {
      next.language = "TypeScript";
      adjustments.push("Language -> TypeScript (Required by Angular)");
    }
    if (next.state === "Zustand" || next.state === "Redux Toolkit") {
      next.state = "NgRx";
      adjustments.push("State -> NgRx");
    }
    if (next.httpClient !== "Angular Http") {
      next.httpClient = "Angular Http";
      adjustments.push("HTTP -> Angular Http");
    }
    if (next.forms !== "Angular Reactive Forms") {
      next.forms = "Angular Reactive Forms";
      adjustments.push("Forms -> Angular Reactive Forms");
    }
    if (next.ui !== "None") {
      next.ui = "None";
      adjustments.push("UI -> None");
    }
    if (next.includeSonner) {
      next.includeSonner = false;
    }
  } else {
    // React
    if (next.tooling === "Angular CLI") {
      next.tooling = "Vite";
      adjustments.push("Tooling -> Vite");
    }
    if (next.state === "NgRx") {
      next.state = "Zustand";
      adjustments.push("State -> Zustand");
    }
    if (next.httpClient === "Angular Http") {
      next.httpClient = "Axios";
      adjustments.push("HTTP -> Axios");
    }
    if (next.forms === "Angular Reactive Forms") {
      next.forms = "React Hook Form + Zod";
      adjustments.push("Forms -> React Hook Form + Zod");
    }
    if (next.ui === "Angular Material" || next.ui === "Ant Design Angular") {
      next.ui = "None";
      adjustments.push("UI -> None");
    }
    if (next.ui === "shadcn/ui" && next.styling !== "Tailwind CSS") {
      next.ui = "None";
      adjustments.push("UI -> None (shadcn/ui requires Tailwind CSS)");
    }
  }

  return {
    reconciled: next,
    changed: adjustments.length > 0,
    adjustments,
  };
}

/**
 * Moves a configuration to the nearest one the CLI accepts and says what moved,
 * so callers can tell the user instead of changing their choices silently.
 */
export function reconcileStack(config: StackConfiguration): {
  config: StackConfiguration;
  adjustments: string[];
} {
  const next: StackConfiguration = structuredClone(config);
  const adjustments: string[] = [];
  const { backend } = next;
  const isServerRendered = () =>
    backend.presentation === "MVC" || backend.presentation === "Razor Pages";

  if (next.projectType === "fullstack" && isServerRendered()) {
    backend.presentation = "Controllers";
    adjustments.push("Presentation -> Controllers");
  }
  if (isServerRendered() && backend.auth === "Identity + JWT") {
    backend.auth = "Identity + Cookies";
    adjustments.push("Auth -> Identity + Cookies");
  }
  if (isServerRendered() && backend.signalR) {
    backend.signalR = false;
    adjustments.push("SignalR -> Off (Web API projects only)");
  }
  if (backend.orm === "Dapper" && backend.auth !== "None") {
    backend.auth = "None";
    adjustments.push("Auth -> None (Identity requires EF Core)");
  }

  const frontend = reconcileFrontendOnFrameworkChange(
    next.frontend,
    next.frontend.framework,
  );
  next.frontend = frontend.reconciled;
  adjustments.push(...frontend.adjustments);

  if (requiresAngularNgRx(next) && next.frontend.state !== "NgRx") {
    next.frontend.state = "NgRx";
    adjustments.push("State -> NgRx (required by Angular authentication)");
  }

  return { config: next, adjustments };
}

export function reconcileCompleteStack(
  config: StackConfiguration,
): StackConfiguration {
  return reconcileStack(config).config;
}

// ---------------------------------------------------------
// 5. VALIDATION ENGINE (Matches CLI validation strictly)
// ---------------------------------------------------------
function toValidationResult(errors: string[]): ValidationResult {
  return { isValid: errors.length === 0, errors, warnings: [] };
}

export function validateBackendStack(
  b: BackendConfiguration,
  projectType: ProjectType = "backend",
): ValidationResult {
  const errors: string[] = [];
  if (projectType === "frontend") {
    return toValidationResult(errors);
  }

  if (
    projectType === "fullstack" &&
    b.presentation !== "Controllers" &&
    b.presentation !== "Minimal API"
  ) {
    errors.push(
      `Full Stack mode only supports Web API (Controllers or Minimal API). Cannot use with backend type "${PRESENTATION_VALUES[b.presentation]}".`,
    );
  }
  if (
    (b.presentation === "MVC" || b.presentation === "Razor Pages") &&
    b.auth === "Identity + JWT"
  ) {
    errors.push(
      `${b.presentation} server-rendered applications use Cookie authentication instead of JWT.`,
    );
  }
  if (b.signalR && !isApiPresentation(b.presentation)) {
    errors.push(
      "SignalR hubs are generated for Web API projects only. Select Controllers or Minimal API, or turn SignalR off.",
    );
  }
  if (b.orm === "Dapper" && b.auth !== "None") {
    errors.push(
      "ASP.NET Core Identity store requires EF Core. Use 'EF Core + Dapper (Hybrid)' or select 'None' for Dapper-only.",
    );
  }
  return toValidationResult(errors);
}

export function validateFrontendStack(
  f: FrontendConfiguration,
  projectType: ProjectType = "frontend",
): ValidationResult {
  const errors: string[] = [];
  if (projectType === "backend") {
    return toValidationResult(errors);
  }

  if (f.framework === "Angular") {
    if (f.tooling !== "Angular CLI") {
      errors.push(`Tooling '${f.tooling}' is not supported for Angular.`);
    }
    if (f.language !== "TypeScript") {
      errors.push("Angular requires TypeScript.");
    }
    if (f.state !== "NgRx" && f.state !== "None") {
      errors.push(`State library '${f.state}' is not supported for Angular.`);
    }
    if (f.httpClient !== "Angular Http") {
      errors.push(
        `HTTP client '${f.httpClient}' is not supported for Angular (use Angular Http).`,
      );
    }
    if (f.forms !== "Angular Reactive Forms") {
      errors.push(
        "Angular projects always use Reactive Forms. Select 'Angular Reactive Forms'.",
      );
    }
    if (f.ui === "Angular Material" || f.ui === "Ant Design Angular") {
      errors.push(
        `UI library '${f.ui}' is not supported yet by the Flatron CLI for Angular. Select 'None'.`,
      );
    } else if (f.ui !== "None") {
      errors.push(`UI library '${f.ui}' is not supported for Angular.`);
    }
  } else {
    if (f.tooling !== "Vite" && f.tooling !== "Next.js") {
      errors.push(`Tooling '${f.tooling}' is not supported for React.`);
    }
    if (f.state === "NgRx") {
      errors.push(`State library '${f.state}' is not supported for React.`);
    }
    if (f.httpClient !== "Axios" && f.httpClient !== "Fetch") {
      errors.push(`HTTP client '${f.httpClient}' is not supported for React.`);
    }
    if (f.forms !== "React Hook Form + Zod" && f.forms !== "None") {
      errors.push(`Forms system '${f.forms}' is not supported for React.`);
    }
    if (f.ui === "Angular Material" || f.ui === "Ant Design Angular") {
      errors.push(`UI library '${f.ui}' is not supported for React.`);
    }
    if (f.ui === "shadcn/ui" && f.styling !== "Tailwind CSS") {
      errors.push(
        "shadcn/ui requires Tailwind CSS. It cannot be used with Bootstrap.",
      );
    }
  }
  return toValidationResult(errors);
}

export function validateCompleteStack(
  config: StackConfiguration,
): ValidationResult {
  const errors = [
    ...validateProjectName(config.projectName).errors,
    ...validateBackendStack(config.backend, config.projectType).errors,
    ...validateFrontendStack(config.frontend, config.projectType).errors,
  ];
  if (requiresAngularNgRx(config) && config.frontend.state === "None") {
    errors.push(ANGULAR_AUTH_REQUIRES_NGRX);
  }
  return toValidationResult(errors);
}

// ---------------------------------------------------------
// 6. PRESET DETERMINISTIC MATCHING
// ---------------------------------------------------------
export function isPresetActive(
  preset: PresetDefinition,
  config: StackConfiguration,
): boolean {
  if (config.projectType !== preset.config.projectType) return false;

  if (config.projectType !== "frontend") {
    const b = config.backend;
    const pb = preset.config.backend;
    if (
      b.presentation !== pb.presentation ||
      b.architecture !== pb.architecture ||
      b.orm !== pb.orm ||
      b.database !== pb.database ||
      b.auth !== pb.auth ||
      b.mapping !== pb.mapping
    ) {
      return false;
    }
  }

  if (config.projectType !== "backend") {
    const f = config.frontend;
    const pf = preset.config.frontend;
    if (
      f.framework !== pf.framework ||
      f.tooling !== pf.tooling ||
      f.language !== pf.language ||
      f.styling !== pf.styling ||
      f.state !== pf.state ||
      f.httpClient !== pf.httpClient ||
      f.forms !== pf.forms ||
      f.ui !== pf.ui
    ) {
      return false;
    }
  }

  return true;
}

// ---------------------------------------------------------
// 7. CLI COMMAND GENERATOR (Canonical Flatron CLI Flags)
// ---------------------------------------------------------
const PRESENTATION_VALUES: Record<BackendPresentation, string> = {
  Controllers: "controllers",
  "Minimal API": "minimal-api",
  MVC: "mvc",
  "Razor Pages": "razor-pages",
};

const ARCHITECTURE_FLAGS: Record<BackendArchitecture, string> = {
  "CQRS + MediatR": "cqrs",
  "Application Services": "services",
};

const ORM_FLAGS: Record<BackendOrm, string> = {
  "EF Core": "efcore",
  Dapper: "dapper",
  "EF Core + Dapper": "hybrid",
};

const DATABASE_VALUES: Record<BackendDatabase, string> = {
  PostgreSQL: "postgresql",
  "SQL Server": "sqlserver",
  SQLite: "sqlite",
};

const AUTH_FLAGS: Record<BackendAuth, string> = {
  "Identity + JWT": "jwt",
  "Identity + Cookies": "cookies",
  None: "none",
};

const TOOLING_FLAGS: Record<FrontendTooling, string> = {
  Vite: "vite",
  "Next.js": "next",
  "Angular CLI": "angular-cli",
};

const STYLING_VALUES: Record<FrontendStyling, string> = {
  "Tailwind CSS": "tailwind",
  Bootstrap: "bootstrap",
};

const STATE_VALUES: Record<FrontendState, string> = {
  Zustand: "zustand",
  "Redux Toolkit": "redux",
  NgRx: "ngrx",
  None: "none",
};

const HTTP_FLAGS: Record<FrontendHttpClient, string> = {
  Axios: "axios",
  Fetch: "fetch",
  "Angular Http": "angular-http",
};

const FORMS_FLAGS: Record<FrontendForms, string> = {
  "React Hook Form + Zod": "rhf-zod",
  "Angular Reactive Forms": "angular-reactive",
  None: "none",
};

const UI_VALUES: Record<FrontendUi, string> = {
  "shadcn/ui": "shadcn",
  "Material UI": "mui",
  "Ant Design": "antd",
  "Angular Material": "angular-material",
  "Ant Design Angular": "antd-angular",
  None: "none",
};

/** Swagger and SignalR hubs are generated for Web API projects only. */
export function isApiPresentation(presentation: BackendPresentation): boolean {
  return presentation === "Controllers" || presentation === "Minimal API";
}

/** The arguments passed to `flatron`, one array entry per argument. */
export function buildCliArgs(config: StackConfiguration): string[] {
  const args: string[] = [
    config.projectName?.trim() || "nexus-app",
    "--type",
    config.projectType,
  ];

  if (config.projectType !== "frontend") {
    const b = config.backend;
    if (config.projectType === "backend" || b.presentation !== "Controllers") {
      args.push("--backend-type", PRESENTATION_VALUES[b.presentation]);
    }
    args.push("--architecture", ARCHITECTURE_FLAGS[b.architecture]);
    args.push("--mapping", b.mapping === "AutoMapper" ? "automapper" : "manual");
    args.push("--orm", ORM_FLAGS[b.orm]);
    args.push("--db", DATABASE_VALUES[b.database]);
    args.push("--auth", AUTH_FLAGS[b.auth]);
    if (b.logging === "Built-in ILogger") args.push("--logging", "builtin");
    if (b.signalR) args.push("--signalr");
    if (b.hangfire) args.push("--hangfire");
    if (b.swagger === false && isApiPresentation(b.presentation)) {
      args.push("--no-swagger");
    }
    if (b.healthChecks === false) args.push("--no-health-checks");
  }

  if (config.projectType !== "backend") {
    const f = config.frontend;
    args.push("--frontend", f.framework.toLowerCase());
    args.push("--frontend-tooling", TOOLING_FLAGS[f.tooling]);
    args.push("--language", f.language.toLowerCase());
    args.push("--styling", STYLING_VALUES[f.styling]);
    args.push("--state", STATE_VALUES[f.state]);
    args.push("--http", HTTP_FLAGS[f.httpClient]);
    args.push("--forms", FORMS_FLAGS[f.forms]);
    args.push("--ui", UI_VALUES[f.ui]);
    args.push(f.includeI18n ? "--localization" : "--no-localization");
  }

  if (config.packageManager && config.packageManager !== "npm") {
    args.push("--package-manager", config.packageManager);
  }

  args.push("--yes");
  return args;
}

/**
 * Every argument is a fixed keyword except the project name, which
 * `validateProjectName` limits to characters no shell interprets.
 */
export function buildCliCommand(config: StackConfiguration): string {
  return `npx flatron ${buildCliArgs(config).join(" ")}`;
}

// ---------------------------------------------------------
// 8. STACK SUMMARY ITEMS GENERATOR
// ---------------------------------------------------------
export interface SummaryChip {
  id: string;
  category: "project" | "backend" | "frontend" | "advanced";
  label: string;
  detail?: string;
  tone: "indigo" | "cyan" | "purple" | "amber" | "emerald";
}

export function generateStackSummary(config: StackConfiguration): SummaryChip[] {
  const chips: SummaryChip[] = [];

  // Project
  const modeLabel =
    config.projectType === "fullstack"
      ? "Full Stack"
      : config.projectType === "backend"
        ? "Backend Only"
        : "Frontend Only";

  chips.push({
    id: "mode",
    category: "project",
    label: modeLabel,
    tone: "indigo",
  });

  if (config.projectType !== "frontend") {
    chips.push({
      id: "dotnet",
      category: "backend",
      label: ".NET 10",
      tone: "cyan",
    });

    chips.push({
      id: "pres",
      category: "backend",
      label: config.backend.presentation,
      tone: "cyan",
    });

    chips.push({
      id: "arch",
      category: "backend",
      label:
        config.backend.architecture === "CQRS + MediatR"
          ? "CQRS"
          : "Services",
      tone: "cyan",
    });

    chips.push({
      id: "orm",
      category: "backend",
      label: config.backend.orm,
      tone: "cyan",
    });

    chips.push({
      id: "db",
      category: "backend",
      label: config.backend.database,
      tone: "cyan",
    });

    chips.push({
      id: "auth",
      category: "backend",
      label: config.backend.auth,
      tone: "cyan",
    });

    if (config.backend.signalR) {
      chips.push({
        id: "signalr",
        category: "backend",
        label: "SignalR",
        tone: "amber",
      });
    }

    if (config.backend.hangfire) {
      chips.push({
        id: "hangfire",
        category: "backend",
        label: "Hangfire",
        tone: "amber",
      });
    }
  }

  if (config.projectType !== "backend") {
    const f = config.frontend;
    chips.push({
      id: "fw",
      category: "frontend",
      label: f.framework,
      detail: f.tooling,
      tone: "purple",
    });

    chips.push({
      id: "styling",
      category: "frontend",
      label: f.styling === "Tailwind CSS" ? "Tailwind" : "Bootstrap",
      tone: "purple",
    });

    if (f.state !== "None") {
      chips.push({
        id: "state",
        category: "frontend",
        label: f.state === "Redux Toolkit" ? "Redux" : f.state,
        tone: "purple",
      });
    }

    chips.push({
      id: "http",
      category: "frontend",
      label: f.httpClient,
      tone: "purple",
    });

    if (f.forms !== "None") {
      chips.push({
        id: "forms",
        category: "frontend",
        label:
          f.forms === "React Hook Form + Zod"
            ? "RHF + Zod"
            : "Reactive Forms",
        tone: "purple",
      });
    }

    if (f.ui !== "None") {
      chips.push({
        id: "ui",
        category: "frontend",
        label: f.ui,
        tone: "purple",
      });
    }

    if (f.includeI18n) {
      chips.push({
        id: "i18n",
        category: "advanced",
        label: "i18n",
        tone: "emerald",
      });
    }
  }

  return chips;
}

/** Version of the CLI that writes the manifest. */
export const CLI_GENERATOR_VERSION = "1.1.0";
/** Installing any application module stamps the manifest with this version. */
export const MODULE_GENERATOR_VERSION = "4.0.0";

export { toProjectPascalCase as toPascalCase };

// ---------------------------------------------------------
// 9. NORMALIZED MANIFEST GENERATOR (.fullstack-app.json)
// ---------------------------------------------------------
interface ManifestModule {
  enabled: boolean;
  version?: string;
}

const MANIFEST_MODULE_KEYS = [
  "auth",
  "users",
  "permissions",
  "audit",
  "notifications",
  "localization",
  "richText",
  "dashboard",
] as const;

export type ManifestModuleKey = (typeof MANIFEST_MODULE_KEYS)[number];

export interface ProjectManifest {
  generatorVersion: string;
  projectName: string;
  paths: { backend: string | null; frontend: string | null };
  backend: {
    enabled: boolean;
    dotnet: string | null;
    targetFramework: string | null;
    presentation: string | null;
    architecture: string | null;
    orm: string | null;
    database: string | null;
    mapping: string | null;
    authentication: string | null;
    realtime: string | null;
    logging?: string;
    backgroundJobs?: string;
  };
  frontend: {
    enabled: boolean;
    library: string | null;
    framework: string | null;
    language: string | null;
    styling: string | null;
    state: string | null;
    httpClient: string | null;
    forms: string | null;
    componentSystem: string | null;
    localization: boolean;
    realtime: string | null;
  };
  packageManager: string;
  modules: Record<ManifestModuleKey, ManifestModule>;
}

function buildManifestBackend(
  config: StackConfiguration,
): ProjectManifest["backend"] {
  if (config.projectType === "frontend") {
    return {
      enabled: false,
      dotnet: null,
      targetFramework: null,
      presentation: null,
      architecture: null,
      orm: null,
      database: null,
      mapping: null,
      authentication: null,
      realtime: null,
    };
  }
  const b = config.backend;
  return {
    enabled: true,
    dotnet: "10",
    targetFramework: "net10.0",
    presentation: PRESENTATION_VALUES[b.presentation],
    architecture:
      b.architecture === "CQRS + MediatR" ? "cqrs-mediatr" : "services",
    orm: b.orm === "EF Core + Dapper" ? "efcore-dapper" : ORM_FLAGS[b.orm],
    database: DATABASE_VALUES[b.database],
    mapping: b.mapping === "AutoMapper" ? "automapper" : "manual",
    authentication:
      b.auth === "Identity + JWT"
        ? "identity-jwt"
        : b.auth === "Identity + Cookies"
          ? "identity"
          : "none",
    realtime: b.signalR ? "signalr" : "none",
    logging: b.logging === "Built-in ILogger" ? "ilogger" : "serilog",
    backgroundJobs: b.hangfire ? "hangfire" : "none",
  };
}

function buildManifestFrontend(
  config: StackConfiguration,
): ProjectManifest["frontend"] {
  if (config.projectType === "backend") {
    return {
      enabled: false,
      library: null,
      framework: null,
      language: null,
      styling: null,
      state: null,
      httpClient: null,
      forms: null,
      componentSystem: null,
      localization: false,
      realtime: null,
    };
  }
  const f = config.frontend;
  return {
    enabled: true,
    library: f.framework.toLowerCase(),
    framework: f.framework === "Angular" ? null : TOOLING_FLAGS[f.tooling],
    language: f.language.toLowerCase(),
    styling: STYLING_VALUES[f.styling],
    state: STATE_VALUES[f.state],
    httpClient:
      f.httpClient === "Angular Http" ? "httpclient" : HTTP_FLAGS[f.httpClient],
    forms:
      f.forms === "React Hook Form + Zod"
        ? "react-hook-form-zod"
        : f.forms === "Angular Reactive Forms"
          ? "reactive-forms"
          : "none",
    componentSystem: UI_VALUES[f.ui],
    localization: f.includeI18n,
    realtime:
      config.projectType === "fullstack" && config.backend.signalR
        ? "signalr"
        : "none",
  };
}

/** The `.fullstack-app.json` contents once project creation has finished. */
export function buildManifest(config: StackConfiguration): ProjectManifest {
  const isFullstack = config.projectType === "fullstack";
  const backend = buildManifestBackend(config);
  const frontend = buildManifestFrontend(config);

  const installed: ManifestModuleKey[] = [];
  if (backend.enabled && config.backend.auth !== "None") {
    installed.push("auth");
  }
  if (isFullstack) {
    installed.push("dashboard");
    // UI localization is always kept. Its database counterpart is skipped when
    // the stack cannot host it, which is not an error.
    if (
      frontend.localization &&
      validateModuleCompatibility("localization", { backend, frontend })
        .compatible
    ) {
      installed.push("localization");
    }
  }

  const modules = Object.fromEntries(
    MANIFEST_MODULE_KEYS.map((key): [ManifestModuleKey, ManifestModule] => [
      key,
      installed.includes(key)
        ? { enabled: true, version: MODULE_GENERATOR_VERSION }
        : { enabled: false },
    ]),
  ) as Record<ManifestModuleKey, ManifestModule>;

  return {
    generatorVersion:
      installed.length > 0 ? MODULE_GENERATOR_VERSION : CLI_GENERATOR_VERSION,
    projectName:
      toProjectPascalCase(config.projectName || "nexus-app") || "NexusApp",
    paths: {
      backend: backend.enabled ? (isFullstack ? "Backend" : ".") : null,
      frontend: frontend.enabled ? (isFullstack ? "Frontend" : ".") : null,
    },
    backend,
    frontend,
    packageManager: config.packageManager || "npm",
    modules,
  };
}

export function buildManifestJson(config: StackConfiguration): string {
  return JSON.stringify(buildManifest(config), null, 2);
}
