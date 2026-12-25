import React from "react";
import { DocsArticle } from "../components/DocsArticle";
import { DocsSection } from "../components/DocsSection";
import { CodeBlock } from "@/shared/components/ui/CodeBlock";
import { buildManifestJson } from "@/features/stack-builder/capabilities";
import { STACK_PRESETS } from "@/features/stack-builder/presets";

export const HowFlatronWorksPage: React.FC = () => (
  <DocsArticle slug="how-flatron-works">
    <DocsSection id="mental-model" title="The four steps">
      <ol>
        <li>
          <strong>Choose the stack.</strong> The Stack Builder writes the command, or the CLI asks you in the terminal.
        </li>
        <li>
          <strong>Create the project.</strong> The CLI writes the solution and records your choices in <code>.fullstack-app.json</code>.
        </li>
        <li>
          <strong>Add features.</strong> Each one is an entity of your business, with its table, endpoints and screens.
        </li>
        <li>
          <strong>Install modules.</strong> These are shared parts, such as permissions or the audit trail.
        </li>
      </ol>
      <p>The first two steps happen once. You repeat the other two for as long as the project grows.</p>
    </DocsSection>

    <DocsSection id="execution-lifecycle" title="What each command writes">
      <dl>
        <dt>
          <code>flatron &lt;project&gt;</code>
        </dt>
        <dd>
          The .NET projects (<code>Domain</code>, <code>Application</code>, <code>Infrastructure</code> and <code>API</code> or <code>Web</code>), the client, the references between them and their packages.
        </dd>
        <dt>
          <code>flatron create feature &lt;Name&gt;</code>
        </dt>
        <dd>
          The entity in Domain, the commands, queries and validators in Application, the database mapping in Infrastructure, the endpoints, and the pages in the client.
        </dd>
        <dt>
          <code>flatron create module &lt;name&gt;</code>
        </dt>
        <dd>
          The files of the module, its registrations in the API and its pages. A module that another one needs is installed first.
        </dd>
      </dl>
    </DocsSection>

    <DocsSection id="manifest-system" title={<>The manifest (<code>.fullstack-app.json</code>)</>}>
      <p>
        Your choices are saved in the project. Later commands read them, so a new feature matches your ORM, client and architecture. Commit this file with your code.
      </p>
      <CodeBlock
        code={buildManifestJson(STACK_PRESETS["fullstack-react"].config)}
        language="json"
        filename=".fullstack-app.json"
      />
      <p>
        This is the manifest of the React + Vite preset. Choosing an authentication mode installs the <code>auth</code> module with the project, and full-stack projects also start with the dashboard.
      </p>
    </DocsSection>

    <DocsSection id="progressive-expansion" title="Changing generated code">
      <p>
        Edit the code freely. Flatron records a hash of every file it writes in <code>.flatron/generated-files.json</code>, so it knows which files you changed. Installing a module stops before it would replace one of them, tells you which file it is, and changes nothing. Only <code>--force</code> overrides that.
      </p>
    </DocsSection>
  </DocsArticle>
);
