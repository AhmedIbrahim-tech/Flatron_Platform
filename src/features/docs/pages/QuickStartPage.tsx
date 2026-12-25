import React from "react";
import { Link } from "react-router-dom";
import { DocsArticle } from "../components/DocsArticle";
import { DocsSection } from "../components/DocsSection";
import { CodeBlock } from "@/shared/components/ui/CodeBlock";

const DATABASE_COMMANDS = `cd Backend
dotnet ef migrations add InitialCreate --project Infrastructure --startup-project API --output-dir Persistence/Migrations
dotnet ef database update --project Infrastructure --startup-project API
cd ..`;

export const QuickStartPage: React.FC = () => (
  <DocsArticle slug="quick-start">
    <DocsSection id="prerequisites" title="Before you start">
      <p>Install these first:</p>
      <ul>
        <li>Node.js 20 or later</li>
        <li>.NET SDK 10, for projects with a backend</li>
        <li>
          The EF Core tools, to create the database: <code>dotnet tool install --global dotnet-ef</code>
        </li>
        <li>SQL Server, for example LocalDB. SQLite projects need no server.</li>
      </ul>
    </DocsSection>

    <DocsSection id="step-1-scaffold" title="1. Create the project">
      <p>
        You do not need to install Flatron. <code>npx</code> downloads it and starts the questions:
      </p>
      <CodeBlock code="npx flatron nexus-app" language="bash" filename="Terminal" />
      <p>
        To skip the questions, accept the defaults: .NET 10 with CQRS, EF Core, SQL Server and JWT, plus Next.js with Redux Toolkit, Tailwind CSS and shadcn/ui.
      </p>
      <CodeBlock code="npx flatron nexus-app --yes" language="bash" filename="Terminal" />
    </DocsSection>

    <DocsSection id="step-2-enter-workspace" title="2. Open the folder">
      <CodeBlock code="cd nexus-app" language="bash" filename="Terminal" />
    </DocsSection>

    <DocsSection id="step-3-run-app" title="3. Create the database and run">
      <p>The API adds its roles when it starts, so the tables must exist first:</p>
      <CodeBlock code={DATABASE_COMMANDS} language="bash" filename="Terminal" />
      <p>Then start the API and the client in two terminals:</p>
      <CodeBlock code="dotnet run --project Backend/API" language="bash" filename="First terminal" />
      <CodeBlock code={"cd Frontend\nnpm run dev"} language="bash" filename="Second terminal" />
      <p>
        The client runs on port 3000 with Next.js, 5173 with Vite and 4200 with Angular. In Development the API serves Swagger UI at <code>http://localhost:5000/swagger</code> and a health check at <code>http://localhost:5000/health</code>.
      </p>
    </DocsSection>

    <DocsSection id="step-4-create-feature" title="4. Add a feature">
      <p>
        In the root folder of the project, generate an entity with its handlers, endpoints and pages. The CLI asks for the fields and rules:
      </p>
      <CodeBlock code="npx flatron create feature Product" language="bash" filename="Terminal" />
      <p>
        A new entity changes the database. Add <code>--migration</code>, or create the migration yourself afterwards.
      </p>
    </DocsSection>

    <DocsSection id="step-5-install-module" title="5. Install a module">
      <p>The default stack already has sign-in. This adds the audit trail:</p>
      <CodeBlock code="npx flatron create module audit" language="bash" filename="Terminal" />
      <p>
        Next, read about the options of the <Link to="/docs/stack-builder">Stack Builder</Link>, the fields of the{" "}
        <Link to="/docs/feature-builder">Feature Builder</Link>, or the other <Link to="/docs/modules">Modules</Link>.
      </p>
    </DocsSection>
  </DocsArticle>
);
