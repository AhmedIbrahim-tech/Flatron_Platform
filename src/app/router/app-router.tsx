import { lazy, type ComponentType } from "react";
import { createBrowserRouter } from "react-router-dom";
import type { RouteObject } from "react-router-dom";
import { WebsiteLayout } from "@/app/layouts/WebsiteLayout";
import { NotFoundPage } from "@/app/pages/NotFoundPage";
import type { PageMeta } from "@/shared/hooks/usePageMeta";
import { RouteError } from "./RouteError";

/**
 * Loads a page's code on first visit. This is React's `lazy`, not the route
 * property of the same name: React Router renders nothing when that one fails,
 * instead of the route's error element.
 */
function lazyPage<Name extends string>(
  load: () => Promise<Record<Name, ComponentType>>,
  name: Name,
) {
  return lazy(async () => ({ default: (await load())[name] }));
}

const FEATURE_BUILDER_META: PageMeta = {
  title: "Feature Builder — Flatron",
  description:
    "Design an entity with fields, relationships and operations, then copy the flatron command that generates it.",
  path: "/features",
};

const featureBuilderRoute = {
  Component: lazyPage(() => import("@/app/pages/FeatureBuilderPage"), "FeatureBuilderPage"),
  handle: FEATURE_BUILDER_META,
};

const pages: RouteObject[] = [
  {
    path: "/",
    Component: lazyPage(() => import("@/app/pages/HomePage"), "HomePage"),
    handle: {
      title: "Flatron — Build your application stack",
      description:
        "Flatron is the CLI and visual builder for scaffolding production-ready full-stack, backend, and frontend applications with clean architecture.",
      path: "/",
    } satisfies PageMeta,
  },
  {
    path: "/builder",
    Component: lazyPage(() => import("@/app/pages/BuilderPage"), "BuilderPage"),
    handle: {
      title: "Stack Builder — Flatron",
      description:
        "Choose a .NET 10 backend and a React or Angular frontend, preview the generated project, and copy one command.",
      path: "/builder",
    } satisfies PageMeta,
  },
  { path: "/features", ...featureBuilderRoute },
  { path: "/feature-builder", ...featureBuilderRoute },
  {
    path: "/modules",
    Component: lazyPage(() => import("@/app/pages/ModuleExplorerPage"), "ModuleExplorerPage"),
    handle: {
      title: "Application Modules — Flatron",
      description:
        "Browse the application modules Flatron can add to a project, with their requirements and packages.",
      path: "/modules",
    } satisfies PageMeta,
  },
  {
    path: "/why-flatron",
    Component: lazyPage(() => import("@/app/pages/WhyFlatronPage"), "WhyFlatronPage"),
    handle: {
      title: "Why Flatron",
      description:
        "What setting up a full-stack .NET project by hand involves, and what Flatron generates instead.",
      path: "/why-flatron",
    } satisfies PageMeta,
  },
  {
    path: "/docs",
    Component: lazyPage(() => import("@/features/docs/components/DocsLayout"), "DocsLayout"),
    // Page titles come from docs-data, which is loaded with the layout.
    children: [
      {
        index: true,
        Component: lazyPage(() => import("@/features/docs/pages/DocsHomePage"), "DocsHomePage"),
      },
      {
        path: "what-is-flatron",
        Component: lazyPage(() => import("@/features/docs/pages/WhatIsFlatronPage"), "WhatIsFlatronPage"),
      },
      {
        path: "who-is-flatron-for",
        Component: lazyPage(() => import("@/features/docs/pages/WhoIsFlatronForPage"), "WhoIsFlatronForPage"),
      },
      {
        path: "quick-start",
        Component: lazyPage(() => import("@/features/docs/pages/QuickStartPage"), "QuickStartPage"),
      },
      {
        path: "how-flatron-works",
        Component: lazyPage(() => import("@/features/docs/pages/HowFlatronWorksPage"), "HowFlatronWorksPage"),
      },
      {
        path: "stack-builder",
        Component: lazyPage(() => import("@/features/docs/pages/StackBuilderDocPage"), "StackBuilderDocPage"),
      },
      {
        path: "feature-builder",
        Component: lazyPage(() => import("@/features/docs/pages/FeatureBuilderDocPage"), "FeatureBuilderDocPage"),
      },
      {
        path: "modules",
        Component: lazyPage(() => import("@/features/docs/pages/ModulesDocPage"), "ModulesDocPage"),
      },
      {
        path: "feature-vs-module",
        Component: lazyPage(() => import("@/features/docs/pages/FeatureVsModulePage"), "FeatureVsModulePage"),
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
];

export const routes: RouteObject[] = [
  {
    element: <WebsiteLayout />,
    errorElement: <RouteError />,
    // Each page catches its own errors, so the site navigation stays usable.
    children: pages.map((page) => ({ ...page, errorElement: <RouteError /> })),
  },
];

export const createAppRouter = () => createBrowserRouter(routes);
