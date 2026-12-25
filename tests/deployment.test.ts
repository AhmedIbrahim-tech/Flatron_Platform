import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DOC_PAGES } from "@/features/docs/docs-data";
import { SITE_URL } from "@/shared/hooks/usePageMeta";

const root = path.resolve(import.meta.dirname, "..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");

interface HeaderRule {
  source: string;
  headers: { key: string; value: string }[];
}
const vercel = JSON.parse(read("vercel.json")) as {
  headers: HeaderRule[];
  rewrites: { source: string; destination: string }[];
};
const html = read("index.html");

describe("deployment", () => {
  it("sends the security headers on every response", () => {
    const { headers } = vercel.headers.find(({ source }) => source === "/(.*)")!;
    const byName = Object.fromEntries(headers.map(({ key, value }) => [key, value]));
    expect(byName["Content-Security-Policy"]).toContain("script-src 'self';");
    expect(byName["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    expect(byName["X-Content-Type-Options"]).toBe("nosniff");
    expect(byName["Strict-Transport-Security"]).toMatch(/max-age=\d{8}/);
    expect(byName["Referrer-Policy"]).toBeTruthy();
    expect(byName["Permissions-Policy"]).toBeTruthy();
  });

  it("has no inline script, which the policy would block", () => {
    expect(html).not.toMatch(/<script(?![^>]*\bsrc=)/);
  });

  it("serves the app for routes but a real 404 for missing assets", () => {
    const rewrite = new RegExp(`^${vercel.rewrites[0].source}$`);
    expect(rewrite.test("/docs/modules")).toBe(true);
    expect(rewrite.test("/assets/gone-abc123.js")).toBe(false);
  });

  it("references only files that exist", () => {
    for (const [, file] of html.matchAll(/(?:href|src|content)="(?:https:\/\/flatron\.vercel\.app)?(\/[\w-]+\.\w+)"/g)) {
      expect(existsSync(path.join(root, "public", file)), file).toBe(true);
    }
  });

  it("lists every page in the sitemap", () => {
    const locations = [...read("public/sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map(
      ([, url]) => url,
    );
    const pages = ["/", "/builder", "/features", "/modules", "/why-flatron", "/docs", ...Object.keys(DOC_PAGES).map((slug) => `/docs/${slug}`)];
    expect(locations.sort()).toEqual(pages.map((page) => `${SITE_URL}${page}`).sort());
    expect(read("public/robots.txt")).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });
});
