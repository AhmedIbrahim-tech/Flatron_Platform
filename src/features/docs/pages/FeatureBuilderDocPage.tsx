import React from "react";
import { Link } from "react-router-dom";
import { DocsArticle } from "../components/DocsArticle";
import { DocsSection } from "../components/DocsSection";
import { DocsTable } from "../components/DocsTable";
import { CodeBlock } from "@/shared/components/ui/CodeBlock";

const CATEGORY_COMMAND =
  'npx flatron create feature Category --plural Categories --yes --field "Name:string:required:max=100"';

const PRODUCT_COMMAND =
  'npx flatron create feature Product --yes --field "Name:string:required:max=100" --field "Price:decimal:required:min=0" --field "Status:enum:name=ProductStatus:values=Active|Draft|Archived:required" --field "Category:relationship:target=Category:type=many-to-one:required:display=Name"';

export const FeatureBuilderDocPage: React.FC = () => (
  <DocsArticle slug="feature-builder">
    <DocsSection id="what-is-a-feature" title="What is a feature?">
      <p>
        A feature is one entity of your business, such as a product, an order or an employee. Describe it in the{" "}
        <Link to="/features">Feature Builder</Link>, or answer the questions of the CLI.
      </p>
      <p>
        Flatron then writes the entity, its database mapping, the handlers or services, the validators, the endpoints, and the pages of the client.
      </p>
    </DocsSection>

    <DocsSection id="configurable-capabilities" title="What you can configure">
      <dl>
        <dt>Layers</dt>
        <dd>The API and the client together, or only one of them.</dd>
        <dt>Dashboard and public pages</dt>
        <dd>
          A dashboard feature is for signed-in people. A public one gets a list and a details page that visitors can read without signing in, files included. Changing data always requires sign-in when the project has authentication.
        </dd>
        <dt>Operations</dt>
        <dd>Search, pagination, create, update, delete and restore. A read-only feature has no write operations.</dd>
        <dt>Permissions</dt>
        <dd>One policy for each operation. This needs the permissions module.</dd>
        <dt>Labels</dt>
        <dd>The singular and plural names in English and Arabic.</dd>
      </dl>
    </DocsSection>

    <DocsSection id="field-types-and-rules" title="Fields and rules">
      <DocsTable
        labelledBy="field-types-and-rules-title"
        columns={["Kind", "Types", "Rules and options"]}
        rows={[
          ["Value", "string, int, long, decimal, double, boolean, Guid, DateTime, DateTimeOffset", "Required, minimum and maximum length or value, decimal precision and scale"],
          ["Enum", "Your own", <>A name and values separated by a pipe: <code>Active|Draft|Archived</code></>],
          ["Relationship", "many-to-one, one-to-one, one-to-many, many-to-many", "Target entity, the property to show, and what happens on delete: restrict, cascade, set null or no action"],
          ["Media", "file, image", "One or several, the maximum size in MB and the maximum number"],
          ["Rich text", "richText", "Formatted text, stored as Tiptap JSON"],
        ]}
      />
    </DocsSection>

    <DocsSection id="concrete-example" title="Example: a product">
      <DocsTable
        labelledBy="concrete-example-title"
        columns={["Field", "Type", "Rules"]}
        rows={[
          ["Name", "string", "Required, up to 100 characters"],
          ["Price", "decimal", "Required, 0 or more"],
          ["Status", "ProductStatus", "Required: Active, Draft or Archived"],
          ["Category", "Many products to one category", "Required"],
        ]}
      />
    </DocsSection>

    <DocsSection id="cli-generation" title="The same example in the CLI">
      <p>
        The target of a relationship must exist, so create <code>Category</code> first:
      </p>
      <CodeBlock code={CATEGORY_COMMAND} filename="1. Category" wrap />
      <CodeBlock code={PRODUCT_COMMAND} filename="2. Product" wrap />
      <p>
        Add <code>--dry-run</code> to list the files without writing them, or <code>--migration</code> to create the EF Core migration as well. Without the flags, <code>npx flatron create feature Product</code> asks you step by step.
      </p>
    </DocsSection>
  </DocsArticle>
);
