import React from "react";
import { PageIntro } from "@/shared/components/ui/PageIntro";

const ROWS = [
  {
    task: "Create the projects",
    manual: "Separate dotnet and npm commands, then move folders into place",
    flatron: "One command creates the solution and the client",
  },
  {
    task: "Separate the layers",
    manual: "Add project references and keep the boundaries by hand",
    flatron: "Domain, Application, Infrastructure and API reference each other correctly",
  },
  {
    task: "Handle requests",
    manual: "Register MediatR, pipeline behaviors and validators",
    flatron: "Commands, queries, handlers and validation, or plain services",
  },
  {
    task: "Reach the database",
    manual: "Write the DbContext, Dapper factory and migrations setup",
    flatron: "EF Core, Dapper or both, ready for the first migration",
  },
  {
    task: "Sign people in",
    manual: "Configure ASP.NET Identity, JWT and refresh tokens",
    flatron: "Identity with JWT or cookies, including the pages",
  },
  {
    task: "Connect the client",
    manual: "Set up the SPA, styling, state and API calls separately",
    flatron: "React or Angular with typed API calls and a state store",
  },
  {
    task: "Repeat it for the next project",
    manual: "Remember what was chosen last time",
    flatron: "The choices are stored in .fullstack-app.json",
  },
];

export const ManualSetupComparison: React.FC<{ heading?: "h1" | "h2" }> = ({
  heading = "h2",
}) => {
  const cell = "block py-1 align-top sm:table-cell sm:py-3.5 sm:pr-8";

  return (
    <section id="comparison" className="w-full py-14 sm:py-20">
      <div className="app-container">
        <PageIntro title="What you no longer set up by hand" heading={heading}>
          The same seven jobs, done manually and done by Flatron. The result is
          plain C# and TypeScript with no runtime dependency on Flatron.
        </PageIntro>

        <table className="block w-full border-t border-border-main text-left text-sm sm:table">
          <thead className="sr-only sm:not-sr-only sm:table-header-group">
            <tr className="border-b border-border-main text-text-muted">
              <th scope="col" className="w-1/4 py-3 pr-8 font-medium">
                Job
              </th>
              <th scope="col" className="py-3 pr-8 font-medium">
                By hand
              </th>
              <th scope="col" className="py-3 pr-8 font-semibold text-text-primary">
                With Flatron
              </th>
            </tr>
          </thead>
          <tbody className="block divide-y divide-border-subtle sm:table-row-group">
            {ROWS.map(({ task, manual, flatron }) => (
              <tr key={task} className="block py-4 sm:table-row">
                <th scope="row" className={`${cell} text-base font-semibold sm:text-sm`}>
                  {task}
                </th>
                <td className={`${cell} text-text-muted`}>
                  <span className="sm:hidden">By hand: </span>
                  {manual}
                </td>
                <td className={`${cell} text-text-primary`}>
                  <span className="font-medium text-accent sm:hidden">With Flatron: </span>
                  {flatron}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
