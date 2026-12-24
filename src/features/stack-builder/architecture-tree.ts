import type { StackConfiguration } from "./types";
import { buildManifest } from "./capabilities";

export interface TreeNode {
  name: string;
  /** Directories end their displayed name with a slash. */
  kind: "dir" | "file";
  note?: string;
  children?: TreeNode[];
}

function file(name: string, note?: string): TreeNode {
  return { name, kind: "file", note };
}

function dir(
  name: string,
  noteOrChildren?: string | TreeNodeInput[],
  children?: TreeNodeInput[],
): TreeNode {
  const note = typeof noteOrChildren === "string" ? noteOrChildren : undefined;
  const nested = Array.isArray(noteOrChildren) ? noteOrChildren : children;
  return {
    name,
    kind: "dir",
    note,
    children: nested?.filter((node): node is TreeNode => Boolean(node)),
  };
}

type TreeNodeInput = TreeNode | false;

function backendNodes(config: StackConfiguration): TreeNode[] {
  const { backend } = config;
  const { projectName, modules } = buildManifest(config);
  const isCqrs = backend.architecture === "CQRS + MediatR";
  const isWeb =
    backend.presentation === "MVC" || backend.presentation === "Razor Pages";
  const isDapperOnly = backend.orm === "Dapper";
  const usesDapper = backend.orm !== "EF Core";
  const hasAuth = backend.auth !== "None";

  const presentation = isWeb
    ? dir("Web", [
        backend.presentation === "MVC" && dir("Controllers"),
        backend.presentation === "MVC" && dir("Views", "Razor views"),
        backend.presentation === "MVC" && hasAuth && dir("ViewModels"),
        backend.presentation === "Razor Pages" && dir("Pages"),
        backend.presentation === "MVC" && dir("Models"),
        dir("DependencyInjection"),
        dir("wwwroot"),
        file("Program.cs"),
      ])
    : dir("API", [
        backend.presentation === "Controllers"
          ? dir("Controllers")
          : dir("Endpoints"),
        dir("Contracts"),
        dir("Middleware"),
        backend.signalR && dir("Hubs", [file("AppHub.cs")]),
        dir("DependencyInjection"),
        file("Program.cs"),
      ]);

  return [
    dir("Domain", [dir("Common"), dir("Entities"), dir("Exceptions")]),
    dir("Application", [
      dir("Abstractions", "Interfaces implemented by Infrastructure"),
      isCqrs && dir("Behaviors", "MediatR pipeline"),
      dir("Common", "Exceptions, models, results"),
      dir("DependencyInjection"),
      isCqrs
        ? dir("Features", "Commands, queries, handlers")
        : dir("Modules", "Application services"),
    ]),
    dir("Infrastructure", [
      dir("Persistence", backend.database, [
        !isDapperOnly && file("ApplicationDbContext.cs"),
        usesDapper && file("DbConnectionFactory.cs", "Dapper connections"),
      ]),
      hasAuth && dir("Identity", "Users and roles"),
      modules.localization.enabled && dir("Localization"),
      dir("DependencyInjection"),
      dir("Seeders"),
    ]),
    presentation,
    file(`${projectName}.slnx`),
  ];
}

function reactNodes(config: StackConfiguration): TreeNode[] {
  const { frontend } = config;
  const isNext = frontend.tooling === "Next.js";
  const isTypeScript = frontend.language === "TypeScript";
  const ts = isTypeScript ? "ts" : "js";
  const tsx = isTypeScript ? "tsx" : "jsx";

  return [
    dir("src", [
      isNext
        ? dir("app", "App Router", [
            dir("(auth)"),
            dir("(dashboard)"),
            dir("(website)"),
            file(`layout.${tsx}`),
            file("globals.css"),
          ])
        : dir("app", [
            dir("layouts"),
            dir("pages"),
            dir("router"),
            file(`App.${tsx}`),
          ]),
      dir("modules", "One folder per feature"),
      dir("shared", "Components, hooks, utilities"),
      dir("lib", [dir("api", `${frontend.httpClient} client`), dir("config")]),
      frontend.state !== "None" && dir("store", frontend.state),
      frontend.includeI18n && dir("i18n", "Translations"),
      !isNext && file(`main.${tsx}`),
      !isNext && file("index.css"),
    ]),
    !isNext && file("index.html"),
    file(isNext ? (isTypeScript ? "next.config.ts" : "next.config.mjs") : `vite.config.${ts}`),
    file("package.json"),
    isTypeScript && file("tsconfig.json"),
  ].filter((node): node is TreeNode => Boolean(node));
}

function angularNodes(config: StackConfiguration): TreeNode[] {
  return [
    dir("src", [
      dir("app", [
        dir("core", "Guards, interceptors, services"),
        dir(
          "features",
          config.frontend.state === "NgRx"
            ? "Lazy-loaded features and their NgRx state"
            : "Lazy-loaded features",
        ),
        dir("layouts"),
        dir("shared"),
        file("app.component.ts"),
        file("app.config.ts"),
        file("app.routes.ts"),
      ]),
      file("main.ts"),
      file("styles.css"),
    ]),
    file("angular.json"),
    file("package.json"),
    file("tsconfig.json"),
  ];
}

/**
 * The main files and folders `flatron` generates for a configuration. Every
 * node must exist in real CLI output: tests check them against fixtures
 * captured from generated projects.
 */
export function buildArchitectureTree(config: StackConfiguration): TreeNode {
  const { projectType, frontend } = config;
  const backend = projectType === "frontend" ? [] : backendNodes(config);
  const client =
    projectType === "backend"
      ? []
      : frontend.framework === "Angular"
        ? angularNodes(config)
        : reactNodes(config);

  return dir(config.projectName.trim() || "nexus-app", [
    dir(".flatron", [
      file("generated-files.json", "Protects your edits from overwrites"),
    ]),
    file(".fullstack-app.json", "Stack manifest"),
    ...(projectType === "fullstack"
      ? [
          dir("Backend", "Clean Architecture, .NET 10", backend),
          dir(
            "Frontend",
            `${frontend.framework}, ${frontend.tooling}`,
            client,
          ),
        ]
      : [...backend, ...client]),
    file("README.md"),
  ]);
}

/** Paths relative to the project root, directories included. */
export function listTreePaths(root: TreeNode): string[] {
  const walk = (node: TreeNode, prefix: string): string[] =>
    (node.children ?? []).flatMap((child) => {
      const path = `${prefix}${child.name}`;
      return [path, ...walk(child, `${path}/`)];
    });
  return walk(root, "");
}
