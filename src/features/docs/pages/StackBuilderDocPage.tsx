import React from "react";
import { Link } from "react-router-dom";
import { DocsArticle } from "../components/DocsArticle";
import { DocsSection } from "../components/DocsSection";
import { DocsTable } from "../components/DocsTable";

export const StackBuilderDocPage: React.FC = () => (
  <DocsArticle slug="stack-builder">
    <DocsSection id="overview" title="Overview">
      <p>
        The <Link to="/builder">Stack Builder</Link> is a form with every option of the CLI. As you change it, it shows the folders you will get, the manifest and the command to run.
      </p>
    </DocsSection>

    <DocsSection id="project-scope" title="Project scope">
      <DocsTable
        labelledBy="project-scope-title"
        columns={["Scope", "Presentation", "Client"]}
        rows={[
          ["Full stack", "Controllers or Minimal API", "React (Vite or Next.js) or Angular"],
          ["Backend only", "Controllers, Minimal API, MVC or Razor Pages", "None, or pages rendered on the server"],
          ["Frontend only", "None", "React or Angular"],
        ]}
      />
      <p>
        MVC and Razor Pages render their own pages, so they are only available in backend-only projects.
      </p>
    </DocsSection>

    <DocsSection id="backend-options" title="Backend options">
      <DocsTable
        labelledBy="backend-options-title"
        columns={["Option", "Choices"]}
        rows={[
          ["Architecture", "CQRS with MediatR, or application services"],
          ["Data access", "EF Core, Dapper, or both"],
          ["Database", "SQL Server, PostgreSQL or SQLite"],
          ["Authentication", "ASP.NET Core Identity with JWT or cookies, or none"],
        ]}
      />
    </DocsSection>

    <DocsSection id="frontend-options" title="Frontend options">
      <DocsTable
        labelledBy="frontend-options-title"
        columns={["Option", "React", "Angular"]}
        rows={[
          ["Tooling", "Vite, Next.js", "Angular CLI"],
          ["Language", "TypeScript, JavaScript", "TypeScript"],
          ["State", "Zustand, Redux Toolkit, none", "NgRx, none"],
          ["Forms", "React Hook Form + Zod, none", "Reactive Forms"],
          ["Components", "shadcn/ui, Material UI, Ant Design, none", "None"],
          ["Styling", "Tailwind CSS, Bootstrap", "Tailwind CSS, Bootstrap"],
        ]}
      />
    </DocsSection>

    <DocsSection id="compatibility-rules" title="What works together">
      <p>
        The builder uses the same rules as the CLI. When a change rules out another choice, it adjusts that choice and tells you.
      </p>
      <ul>
        <li>
          <strong>Identity needs EF Core.</strong> With Dapper alone, authentication must be none. Choose EF Core + Dapper to have both.
        </li>
        <li>
          <strong>MVC and Razor Pages use cookies</strong>, not JWT.
        </li>
        <li>
          <strong>Angular with authentication needs NgRx.</strong>
        </li>
        <li>
          <strong>shadcn/ui needs Tailwind CSS.</strong> With Bootstrap, use Material UI, Ant Design or none.
        </li>
      </ul>
    </DocsSection>

    <DocsSection id="builder-outputs" title="The result">
      <dl>
        <dt>Architecture</dt>
        <dd>The main projects, folders and files.</dd>
        <dt>Config</dt>
        <dd>The <code>.fullstack-app.json</code> the CLI writes in the project.</dd>
        <dt>CLI</dt>
        <dd>The command with the exact flags, ready to copy.</dd>
      </dl>
    </DocsSection>
  </DocsArticle>
);
