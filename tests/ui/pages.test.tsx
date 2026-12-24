// @vitest-environment jsdom
import "../support/dom";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import { lazy } from "react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, matchRoutes, RouterProvider } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { routes } from "@/app/router/app-router";
import { DOC_PAGES } from "@/features/docs/docs-data";

const DOC_PATHS = Object.keys(DOC_PAGES).map((slug) => `/docs/${slug}`);
const PATHS = [
  "/", "/builder", "/features", "/modules", "/why-flatron", "/docs", ...DOC_PATHS,
];

async function open(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const view = render(<RouterProvider router={router} />);
  await screen.findByRole("main", {}, { timeout: 10_000 });
  await screen.findByRole("heading", { level: 1 }, { timeout: 10_000 });
  return { router, ...view };
}

const isKnownRoute = (path: string) =>
  matchRoutes(routes, path)?.at(-1)?.route.path !== "*";

describe.each(PATHS)("%s", (path) => {
  it("renders one h1, unique ids and only working internal links", async () => {
    const { container } = await open(path);

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.queryByText("404")).toBeNull();

    const ids = [...container.querySelectorAll("[id]")].map(({ id }) => id);
    expect(ids).toEqual([...new Set(ids)]);

    for (const link of container.querySelectorAll("a[href]")) {
      const href = link.getAttribute("href")!;
      if (href.startsWith("#")) {
        expect(ids, href).toContain(href.slice(1));
      } else if (href.startsWith("/")) {
        expect(isKnownRoute(href.split("#")[0]), href).toBe(true);
      }
      expect(link.querySelector("button"), href).toBeNull();
    }
    for (const button of screen.getAllByRole("button")) {
      expect(
        button.textContent?.trim() || button.getAttribute("aria-label"),
        button.outerHTML,
      ).toBeTruthy();
    }
  }, 20_000);
});

describe("documentation pages", () => {
  it.each(Object.values(DOC_PAGES))("$slug has every section in its contents", async (page) => {
    const { container } = await open(`/docs/${page.slug}`);
    for (const { id } of page.toc) {
      expect(container.querySelector(`#${id}`), id).not.toBeNull();
    }
  });

  it("navigates between pages without reloading", async () => {
    const { router } = await open("/docs/quick-start");
    const main = screen.getByRole("main");
    await userEvent.click(within(main).getAllByRole("link", { name: "Modules" }).at(-1)!);
    await waitFor(() => expect(router.state.location.pathname).toBe("/docs/modules"));
  });
});

describe("router errors", () => {
  it("shows the 404 page only for unknown addresses", async () => {
    await open("/does-not-exist");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/not found/i);
  });

  it("reports a failing page as an error and keeps the navigation", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const [root] = routes;
    const broken = [
      {
        ...root,
        children: root.children!.map((route) =>
          route.path === "/modules"
            ? { path: "/modules", errorElement: route.errorElement, Component: () => { throw new Error("boom"); } }
            : route,
        ),
      },
    ] as typeof routes;
    render(
      <RouterProvider router={createMemoryRouter(broken, { initialEntries: ["/modules"] })} />,
    );

    expect(await screen.findByRole("heading", { name: "Something went wrong" })).toBeTruthy();
    expect(screen.queryByText(/not found/i)).toBeNull();
    expect(screen.getByRole("banner")).toBeTruthy();
    consoleError.mockRestore();
  });

  it("explains a page whose code is gone after a release", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const [root] = routes;
    const stale = [
      {
        ...root,
        children: [
          {
            path: "/builder",
            errorElement: root.errorElement,
            Component: lazy(() =>
              Promise.reject(new TypeError("Failed to fetch dynamically imported module: /assets/x.js")),
            ),
          },
        ],
      },
    ] as typeof routes;
    render(
      <RouterProvider router={createMemoryRouter(stale, { initialEntries: ["/builder"] })} />,
    );
    expect(
      await screen.findByRole("heading", { name: "This page could not be loaded" }),
    ).toBeTruthy();
    consoleError.mockRestore();
  });
});

it("moves focus to the heading of the new page", async () => {
  const { router } = await open("/");
  await act(() => router.navigate("/docs"));
  const heading = await screen.findByRole("heading", { level: 1, name: /documentation/i }, { timeout: 10_000 });

  await waitFor(() => expect(document.activeElement).toBe(heading));
});
