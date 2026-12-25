import React from "react";
import { DocsArticle } from "../components/DocsArticle";
import { DocsSection } from "../components/DocsSection";

export const WhoIsFlatronForPage: React.FC = () => (
  <DocsArticle slug="who-is-flatron-for">
    <DocsSection id="ideal-audiences" title="Who uses it">
      <dl>
        <dt>.NET backend developers</dt>
        <dd>
          You want an ASP.NET Core API with MediatR, FluentValidation, EF Core or Dapper and JWT sign-in, without assembling it by hand.
        </dd>
        <dt>Full-stack teams</dt>
        <dd>
          You build the client in React or Angular and want it to match the .NET API from the first commit.
        </dd>
        <dt>Architects and tech leads</dt>
        <dd>You want several projects to share the same structure and conventions.</dd>
        <dt>Consultants</dt>
        <dd>You start internal tools or client projects often and repeat the same setup every time.</dd>
      </dl>
    </DocsSection>

    <DocsSection id="target-scenarios" title="Where it fits">
      <ul>
        <li>A new line-of-business application that needs sign-in, permissions and an audit trail.</li>
        <li>A system with many entities, such as products, orders and invoices, that need the same list, form and endpoints.</li>
        <li>A team that wants one folder structure and one way to validate, map and query data.</li>
      </ul>
    </DocsSection>

    <DocsSection id="who-it-is-not-for" title="When not to use it">
      <ul>
        <li>The backend is not .NET: Python, Node.js, Go or Java.</li>
        <li>The project is a static website or a blog with no application behind it.</li>
        <li>You want to build an application without code. Flatron writes source code, and you maintain it.</li>
      </ul>
    </DocsSection>
  </DocsArticle>
);
