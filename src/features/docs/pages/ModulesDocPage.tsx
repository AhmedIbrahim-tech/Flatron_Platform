import React from "react";
import { DocsArticle } from "../components/DocsArticle";
import { DocsCallout } from "../components/DocsCallout";
import { DocsSection } from "../components/DocsSection";
import { CodeBlock } from "@/shared/components/ui/CodeBlock";
import { getModuleRequirements } from "@/features/modules/module-requirements";
import { CLI_MODULES } from "@/features/modules/modules-data";

const INSTALL_COMMANDS = `# Install the audit trail
npx flatron create module audit

# See the changes without writing files
npx flatron create module notifications --dry-run

# Pick from a list
npx flatron create module`;

export const ModulesDocPage: React.FC = () => (
  <DocsArticle slug="modules">
    <DocsSection id="what-is-a-module" title="What is a module?">
      <p>
        A module is a finished part that many applications share, such as sign-in or an audit trail. You install it into a Flatron project, and the features you already have use it. A feature, in contrast, describes one entity of your own business.
      </p>
    </DocsSection>

    <DocsSection id="the-8-available-modules" title="The eight modules">
      <dl>
        {Object.values(CLI_MODULES).map((module) => (
          <React.Fragment key={module.id}>
            <dt>
              {module.name} <code>{module.id}</code>
            </dt>
            <dd>
              {module.description}
              <span className="mt-1 block text-xs text-text-muted">
                Requires{" "}
                {[
                  ...getModuleRequirements(module),
                  ...module.requires.map((id) => `${CLI_MODULES[id].name} module`),
                ].join(", ")}
                . {module.changesDatabase ? "Adds tables, so it needs a migration." : "Does not change the database."}
              </span>
            </dd>
          </React.Fragment>
        ))}
      </dl>
    </DocsSection>

    <DocsSection id="module-dependencies" title="Requirements">
      <p>
        The CLI checks these before it writes anything. If a required module is missing, it installs that one first.
      </p>
      <ul>
        <li>Users, permissions and notifications need the <code>auth</code> module.</li>
        <li>Modules that add tables need EF Core or EF Core + Dapper. A Dapper-only project cannot use them.</li>
        <li>Users, audit, notifications and localization need Controllers or Minimal API, not MVC or Razor Pages.</li>
        <li>In Angular, authentication, users, audit and notifications need NgRx.</li>
      </ul>
    </DocsSection>

    <DocsSection id="installing-modules" title="Installing a module">
      <p>Run the command in the root folder of your project:</p>
      <CodeBlock code={INSTALL_COMMANDS} language="bash" filename="Terminal" />
      <DocsCallout type="warning" title="Your database is never updated for you">
        Add <code>--migration</code> to create the migration, then review it and apply it yourself.
      </DocsCallout>
    </DocsSection>
  </DocsArticle>
);
