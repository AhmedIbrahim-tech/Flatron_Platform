import React from "react";
import { DocsPageHeader } from "../components/DocsPageHeader";
import { DocsCard } from "../components/DocsCard";

const STEPS = [
  {
    title: "Choose the stack",
    text: "Pick the options in the Stack Builder and copy the command it writes.",
  },
  {
    title: "Create the project",
    text: "Run the command. It creates the backend, the client and the solution file.",
    code: "npx flatron nexus-app",
  },
  {
    title: "Add your features",
    text: "Describe each entity once. The table, endpoints and screens follow.",
    code: "npx flatron create feature Product",
  },
  {
    title: "Install modules when you need them",
    text: "Permissions, audit trail, notifications and the rest work with your features.",
    code: "npx flatron create module permissions",
  },
];

export const DocsHomePage: React.FC = () => {
  return (
    <div className="w-full max-w-3xl">
      <DocsPageHeader
        title="Flatron documentation"
        description="How to create a .NET 10 project, add features to it and install ready-made modules. Everything Flatron writes is plain C# and TypeScript that you own."
      />

      <h2 className="mb-3 text-xl">Start here</h2>
      <ul className="divide-y divide-border-subtle border-y border-border-main">
        <DocsCard
          title="Quick Start"
          description="From an empty folder to a running application in about five minutes."
          href="/docs/quick-start"
        />
        <DocsCard
          title="Stack Builder"
          description="What each backend and frontend option does, and which ones work together."
          href="/docs/stack-builder"
        />
        <DocsCard
          title="Feature Builder"
          description="Fields, validation, relationships, uploads and public pages."
          href="/docs/feature-builder"
        />
        <DocsCard
          title="Modules"
          description="Authentication, users, permissions, audit trail and four more."
          href="/docs/modules"
        />
        <DocsCard
          title="Feature or module?"
          description="Read this when you are not sure which command you need."
          href="/docs/feature-vs-module"
        />
      </ul>

      <h2 className="mt-12 mb-3 text-xl">How the work goes</h2>
      <ol className="list-decimal space-y-5 pl-5 text-sm marker:font-semibold marker:text-text-muted">
        {STEPS.map(({ title, text, code }) => (
          <li key={title} className="pl-2">
            <span className="text-base font-semibold">{title}</span>
            <p className="mt-0.5 text-text-secondary">{text}</p>
            {code && <code className="mt-1 block font-mono text-xs text-accent">{code}</code>}
          </li>
        ))}
      </ol>
    </div>
  );
};
