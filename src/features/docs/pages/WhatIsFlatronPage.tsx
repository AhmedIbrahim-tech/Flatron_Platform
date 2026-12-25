import React from "react";
import { DocsArticle } from "../components/DocsArticle";
import { DocsSection } from "../components/DocsSection";
import { ArchitectureTree } from "@/features/stack-builder/components/ArchitectureTree";
import { STACK_PRESETS } from "@/features/stack-builder/presets";

export const WhatIsFlatronPage: React.FC = () => (
  <DocsArticle slug="what-is-flatron">
    <DocsSection id="overview" title="Overview">
      <p>
        <strong>Flatron</strong> is a command-line tool that creates .NET 10 applications and keeps adding to them. You choose a stack, and it writes the solution, the client and the code that connects them. Later you use the same tool to add features and modules.
      </p>
      <p>
        It replaces the first days of a project: creating the layers, configuring MediatR and the DbContext, writing the same list and form for each entity.
      </p>
    </DocsSection>

    <DocsSection id="what-flatron-is-and-is-not" title="What it is, and what it is not">
      <p>Flatron is:</p>
      <ul>
        <li>A source code generator for new projects.</li>
        <li>A generator for features and modules inside those projects.</li>
        <li>A browser tool that shows which options work together.</li>
      </ul>
      <p>Flatron is not:</p>
      <ul>
        <li>A runtime framework. Your application does not reference it.</li>
        <li>A replacement for ASP.NET Core, React or Angular. It writes code for them.</li>
        <li>Something you deploy. Your servers never need it.</li>
      </ul>
      <p>
        Once the project exists you can build, run and deploy it without Flatron. The source code is yours.
      </p>
    </DocsSection>

    <DocsSection id="cli-and-platform-relationship" title="The website and the CLI">
      <p>
        This website only helps you choose. It checks your options, shows the folders you will get and writes the command. It does not create files or keep your choices on a server.
      </p>
      <p>
        The CLI does the work on your machine: it writes the files, adds the project references and installs the NuGet and npm packages. You can use it without this website, because it asks the same questions in the terminal.
      </p>
    </DocsSection>

    <DocsSection id="generated-output" title="What you get">
      <p>
        A Clean Architecture solution. This is the React + Vite preset, two levels deep:
      </p>
      <div
        role="region"
        aria-label="Generated project structure"
        tabIndex={0}
        className="mt-4 overflow-x-auto rounded-lg"
      >
        <ArchitectureTree config={STACK_PRESETS["fullstack-react"].config} depth={2} />
      </div>
    </DocsSection>

    <DocsSection id="key-benefits" title="Conventions">
      <ul>
        <li>The code follows the documented patterns of ASP.NET Core, React and Angular, so there is nothing new to learn.</li>
        <li>The client has a TypeScript type for each request and response of the API. JavaScript projects get the same code without the types.</li>
      </ul>
    </DocsSection>
  </DocsArticle>
);
