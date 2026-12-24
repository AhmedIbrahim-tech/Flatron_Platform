import React from "react";
import { Check, X } from "lucide-react";

interface ComparisonRow {
  feature: string;
  category: string;
  manual: string;
  flatron: string;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    category: "Scaffolding",
    feature: "Project Creation",
    manual: "Multiple separate CLI commands and manual folder assembly",
    flatron: "One command unified scaffolding (npx flatron nexus-app)",
  },
  {
    category: "Architecture",
    feature: "Clean Architecture",
    manual: "Manual project references and boundary configuration",
    flatron: "Domain, Application, Infrastructure, and API pre-wired",
  },
  {
    category: "Architecture",
    feature: "CQRS / Handlers",
    manual: "Manual MediatR pipeline behaviors and DI container setup",
    flatron: "CQRS commands, queries, handlers, and validation behaviors",
  },
  {
    category: "Data",
    feature: "Persistence Layer",
    manual: "Manual DbContext, Dapper factories, and migrations setup",
    flatron: "EF Core, Dapper, or Hybrid persistence out-of-the-box",
  },
  {
    category: "Security",
    feature: "Authentication",
    manual: "Complex ASP.NET Identity and JWT middleware configuration",
    flatron: "Pre-configured Identity, JWT Bearer, or Cookies",
  },
  {
    category: "Frontend",
    feature: "Full-Stack Integration",
    manual: "Separate SPA setup, styling setup, and API fetcher wiring",
    flatron: "React or Angular with Tailwind, state stores, and typed clients",
  },
  {
    category: "Manifest",
    feature: "Reproducibility",
    manual: "No schema definition for team reproduction",
    flatron: "Declarative .fullstack-app.json stack manifest",
  },
];

/** `heading` is "h1" where this section opens the page. */
export const ManualSetupComparison: React.FC<{ heading?: "h1" | "h2" }> = ({
  heading: Heading = "h2",
}) => {
  return (
    <section id="comparison" className="relative w-full py-16 sm:py-20 bg-page">
      <div className="app-container">
        {/* Header */}
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-3 py-1 font-mono text-xs font-medium text-text-secondary shadow-xs">
            <span className="flex h-2 w-2 rounded-full bg-accent" />
            <span>Why Flatron</span>
          </div>
          <Heading className="mt-3 font-heading text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            Manual assembly vs Flatron
          </Heading>
          <p className="mt-2 text-xs sm:text-sm text-text-secondary leading-relaxed">
            Compare manually assembling enterprise .NET architectures against generating a verified, reproducible solution.
          </p>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-card">
          <table className="block w-full text-left text-xs sm:table">
            <thead className="sr-only border-b border-border-subtle bg-surface-secondary font-mono text-[11px] uppercase tracking-wider text-text-muted sm:not-sr-only sm:table-header-group">
              <tr>
                <th scope="col" className="w-1/4 px-5 py-3.5 font-semibold">
                  Capability
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Manual setup
                </th>
                <th scope="col" className="px-5 py-3.5 font-bold text-accent">
                  Flatron
                </th>
              </tr>
            </thead>
            <tbody className="block divide-y divide-border-subtle sm:table-row-group">
              {COMPARISON_ROWS.map((row) => (
                <tr
                  key={row.feature}
                  className="block space-y-2 px-5 py-4 transition-colors hover:bg-surface-secondary/60 sm:table-row"
                >
                  <th
                    scope="row"
                    className="block text-left font-normal sm:table-cell sm:px-5 sm:py-4"
                  >
                    <span className="block font-heading font-semibold text-text-primary">
                      {row.feature}
                    </span>
                    <span className="mt-0.5 block font-mono text-[11px] text-text-muted">
                      {row.category}
                    </span>
                  </th>
                  <td className="block leading-relaxed text-text-muted sm:table-cell sm:px-5 sm:py-4">
                    <span className="flex items-start gap-2">
                      <X
                        aria-hidden="true"
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-danger"
                      />
                      {row.manual}
                    </span>
                  </td>
                  <td className="block font-medium leading-relaxed text-text-primary sm:table-cell sm:px-5 sm:py-4">
                    <span className="flex items-start gap-2">
                      <Check
                        aria-hidden="true"
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success"
                      />
                      {row.flatron}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
