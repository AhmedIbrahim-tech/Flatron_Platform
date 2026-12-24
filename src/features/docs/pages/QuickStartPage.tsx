import React from "react";
import { Link } from "react-router-dom";
import { DocsPageHeader } from "../components/DocsPageHeader";
import { DocsToc } from "../components/DocsToc";
import { DocsCallout } from "../components/DocsCallout";
import { DocsNextPrevious } from "../components/DocsNextPrevious";
import { DOC_PAGES } from "../docs-data";
import { CodeBlock } from "@/shared/components/ui/CodeBlock";

const DATABASE_COMMANDS = `cd Backend
dotnet ef migrations add InitialCreate --project Infrastructure --startup-project API --output-dir Persistence/Migrations
dotnet ef database update --project Infrastructure --startup-project API
cd ..`;

export const QuickStartPage: React.FC = () => {
  const meta = DOC_PAGES["quick-start"];

  return (
    <div className="flex items-start gap-8 w-full">
      <div className="flex-1 min-w-0">
        <DocsPageHeader
          title={meta.title}
          description={meta.description}
          section={meta.section}
        />

        {/* Section 1: Prerequisites */}
        <section id="prerequisites" className="space-y-3">
          <h2 className="font-heading text-xl font-bold text-text-primary">
            Prerequisites
          </h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Ensure your local machine has the following tools installed before getting started:
          </p>
          <ul className="list-disc pl-5 text-xs sm:text-sm text-text-secondary space-y-1.5 font-sans">
            <li><strong>Node.js</strong> &ge; 20.x</li>
            <li><strong>.NET SDK</strong> &ge; 10.0 <em>(for projects with a backend)</em></li>
            <li><strong>EF Core tools</strong> <em>(to create the database)</em>: <code className="font-mono text-xs text-accent">dotnet tool install --global dotnet-ef</code></li>
            <li><strong>SQL Server</strong>, for example LocalDB <em>(only for the default database; SQLite needs no server)</em></li>
          </ul>
        </section>

        {/* Section 2: Step 1 Scaffold */}
        <section id="step-1-scaffold" className="mt-10 space-y-3">
          <h2 className="font-heading text-xl font-bold text-text-primary flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent/10 text-accent font-mono text-xs font-bold">1</span>
            <span>Scaffold a Solution</span>
          </h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Run the Flatron CLI directly using <code className="font-mono text-xs text-accent">npx</code> without prior installation:
          </p>
          <CodeBlock
            code="npx flatron nexus-app"
            language="bash"
            filename="Interactive Wizard"
          />
          <p className="text-xs text-text-muted">
            Or skip the questions and use the defaults: .NET 10 with CQRS, EF Core, SQL Server and JWT, plus Next.js with Redux Toolkit, Tailwind CSS and shadcn/ui.
          </p>
          <CodeBlock
            code="npx flatron nexus-app --yes"
            language="bash"
            filename="Non-Interactive Defaults"
          />
        </section>

        {/* Section 3: Step 2 Enter Workspace */}
        <section id="step-2-enter-workspace" className="mt-10 space-y-3">
          <h2 className="font-heading text-xl font-bold text-text-primary flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-info/10 text-info font-mono text-xs font-bold">2</span>
            <span>Enter the Project Directory</span>
          </h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Navigate into the generated application workspace:
          </p>
          <CodeBlock
            code="cd nexus-app"
            language="bash"
          />
        </section>

        {/* Section 4: Step 3 Run */}
        <section id="step-3-run-app" className="mt-10 space-y-3">
          <h2 className="font-heading text-xl font-bold text-text-primary flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-success/10 text-success font-mono text-xs font-bold">3</span>
            <span>Run Backend &amp; Frontend</span>
          </h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Create the database first. The API seeds its roles when it starts, so the tables must exist:
          </p>
          <CodeBlock
            code={DATABASE_COMMANDS}
            language="bash"
            filename="Create the database"
          />
          <p className="text-sm text-text-secondary leading-relaxed">
            Then start the ASP.NET Core API and the frontend in two terminals:
          </p>

          <div className="space-y-3">
            <div>
              <span className="text-xs font-semibold text-text-primary font-heading">Backend API:</span>
              <CodeBlock
                code="dotnet run --project Backend/API"
                language="bash"
                filename="Backend Terminal"
              />
            </div>

            <div>
              <span className="text-xs font-semibold text-text-primary font-heading">Frontend:</span>
              <CodeBlock
                code={"cd Frontend\nnpm run dev"}
                language="bash"
                filename="Frontend Terminal"
              />
            </div>
          </div>

          <DocsCallout type="tip" title="Swagger & Open API">
            In Development the API serves Swagger UI at <code className="font-mono text-xs text-accent">http://localhost:5000/swagger</code> and a health check at <code className="font-mono text-xs text-accent">http://localhost:5000/health</code>. The frontend runs on port 3000 with Next.js, 5173 with Vite and 4200 with Angular.
          </DocsCallout>
        </section>

        {/* Section 5: Step 4 Create Feature */}
        <section id="step-4-create-feature" className="mt-10 space-y-3">
          <h2 className="font-heading text-xl font-bold text-text-primary flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent/10 text-accent font-mono text-xs font-bold">4</span>
            <span>Create a Business Domain Feature</span>
          </h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Inside your project root, generate a complete feature with an entity, CQRS handlers, API endpoints and data tables:
          </p>
          <CodeBlock
            code="npx flatron create feature Product"
            language="bash"
            filename="Terminal"
          />
          <p className="text-xs text-text-muted">
            The interactive prompt guides you through fields, validation rules and relationships. A new entity changes the database, so add <code className="font-mono text-accent">--migration</code> or create the migration yourself afterwards.
          </p>
        </section>

        {/* Section 6: Step 5 Install Module */}
        <section id="step-5-install-module" className="mt-10 space-y-3">
          <h2 className="font-heading text-xl font-bold text-text-primary flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-warning/10 text-warning font-mono text-xs font-bold">5</span>
            <span>Install an Application Module</span>
          </h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Add a cross-cutting capability such as the Audit Trail in one command. Authentication is already included in the default stack:
          </p>
          <CodeBlock
            code="npx flatron create module audit"
            language="bash"
            filename="Terminal"
          />
          <DocsCallout type="note" title="Next Steps">
            Explore how the <Link to="/docs/stack-builder" className="text-accent underline font-semibold">Stack Builder</Link>, <Link to="/docs/feature-builder" className="text-accent underline font-semibold">Feature Builder</Link>, and <Link to="/docs/modules" className="text-accent underline font-semibold">Modules</Link> integrate across the development lifecycle.
          </DocsCallout>
        </section>

        <DocsNextPrevious previous={meta.previous} next={meta.next} />
      </div>

      <DocsToc items={meta.toc} />
    </div>
  );
};
