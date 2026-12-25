import React, { type ReactNode } from "react";
import { Link } from "react-router-dom";
import { PageIntro } from "@/shared/components/ui/PageIntro";
import { linkClasses } from "@/shared/components/ui/link-classes";

const Step = ({
  title,
  command,
  to,
  linkText,
  children,
}: {
  title: string;
  command: string;
  to: string;
  linkText: string;
  children: ReactNode;
}) => (
  <li className="grid gap-x-10 gap-y-3 border-t border-border-main py-6 md:grid-cols-[1fr_1.4fr]">
    <div>
      <h3 className="text-lg">{title}</h3>
      <code className="mt-2 block font-mono text-xs text-text-secondary">{command}</code>
    </div>
    <div className="max-w-xl text-sm text-text-secondary">
      <p>{children}</p>
      <Link to={to} className={`mt-3 inline-block ${linkClasses}`}>
        {linkText}
      </Link>
    </div>
  </li>
);

export const ExtendYourProjectSection: React.FC = () => {
  return (
    <section id="extend" className="w-full py-14 sm:py-20">
      <div className="app-container">
        <PageIntro title="Keep generating as the project grows" heading="h2">
          Run the same tool inside the project folder. It adds files next to
          yours and leaves the ones you edited alone.
        </PageIntro>
        <ol>
          <Step
            title="Add a feature"
            command="npx flatron create feature Product"
            to="/features"
            linkText="Design a feature"
          >
            An entity with typed fields, validation, relationships and uploads
            becomes the domain class, handlers or services, endpoints, and the
            list, details and form pages.
          </Step>
          <Step
            title="Install a module"
            command="npx flatron create module audit"
            to="/modules"
            linkText="Browse the 8 modules"
          >
            Authentication, users, permissions, audit trail, notifications,
            localization, rich text and the dashboard shell. A module that needs
            another one installs it first.
          </Step>
        </ol>
      </div>
    </section>
  );
};
