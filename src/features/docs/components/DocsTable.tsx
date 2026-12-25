import React, { type ReactNode } from "react";

interface DocsTableProps {
  labelledBy: string;
  columns: string[];
  rows: ReactNode[][];
}

export const DocsTable: React.FC<DocsTableProps> = ({ labelledBy, columns, rows }) => (
  <div role="region" aria-labelledby={labelledBy} tabIndex={0} className="mt-4 overflow-x-auto">
    <table className="w-full min-w-[34rem] text-left text-sm">
      <thead className="border-b border-border-main text-text-muted">
        <tr>
          {columns.map((column) => (
            <th key={column} scope="col" className="py-2 pr-6 font-medium">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-border-subtle align-top text-text-secondary">
        {rows.map(([heading, ...cells], row) => (
          <tr key={row}>
            <th scope="row" className="py-2.5 pr-6 font-medium text-text-primary">
              {heading}
            </th>
            {cells.map((cell, column) => (
              <td key={column} className="py-2.5 pr-6 last:pr-0">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
