import React from "react";
import { DocsArticle } from "../components/DocsArticle";
import { DocsSection } from "../components/DocsSection";
import { DocsTable } from "../components/DocsTable";

export const FeatureVsModulePage: React.FC = () => (
  <DocsArticle slug="feature-vs-module">
    <DocsSection id="the-core-mental-model" title="The difference">
      <p>
        A <strong>feature</strong> is something your business has: a product, an invoice, a patient, a booking. You define its fields, and nobody else has the same one.
      </p>
      <p>
        A <strong>module</strong> is something most applications need: sign-in, permissions, an audit trail, notifications. It is already written, and you install it.
      </p>
    </DocsSection>

    <DocsSection id="comparison-matrix" title="Side by side">
      <DocsTable
        labelledBy="comparison-matrix-title"
        columns={["Question", "Feature", "Module"]}
        rows={[
          ["Command", <code>flatron create feature &lt;Name&gt;</code>, <code>flatron create module &lt;name&gt;</code>],
          ["You decide", "The name, fields, relationships and operations", "Only whether to install it"],
          ["It writes", "Entity, handlers, DTOs, endpoints, list and form", "Services, middleware or interceptors, and its own pages"],
          ["How many", "As many as your business needs", "Eight are available"],
          ["Examples", "Product, Order, Customer, Invoice", "auth, users, permissions, audit, notifications"],
        ]}
      />
    </DocsSection>

    <DocsSection id="decision-guide" title="Which one do I need?">
      <DocsTable
        labelledBy="decision-guide-title"
        columns={["You need to", "Use"]}
        rows={[
          ["Store products with a price, a SKU and categories", "A feature"],
          ["Let people sign in with a password", <>The <code>auth</code> module</>],
          ["Know who changed a record, and when", <>The <code>audit</code> module</>],
          ["Handle support tickets from customers", "A feature"],
          ["Show notifications inside the application", <>The <code>notifications</code> module</>],
        ]}
      />
    </DocsSection>

    <DocsSection id="real-world-example" title="Example: an online store">
      <DocsTable
        labelledBy="real-world-example-title"
        columns={["Part", "Kind", "Why"]}
        rows={[
          ["Product, Category", "Features", "The catalog visitors read"],
          ["Order, Customer", "Features", "The sales the team handles"],
          [<code>auth</code>, "Module", "Accounts for customers and staff"],
          [<code>permissions</code>, "Module", "Only managers can change prices"],
          [<code>audit</code>, "Module", "A record of every order change"],
        ]}
      />
      <p>
        Install <code>auth</code> and <code>permissions</code> before the features. Features you generate afterwards are then protected from the start.
      </p>
    </DocsSection>
  </DocsArticle>
);
