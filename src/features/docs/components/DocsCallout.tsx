import React, { type ReactNode } from "react";

interface DocsCalloutProps {
  type?: "note" | "tip" | "warning";
  title?: string;
  children: ReactNode;
}

const CALLOUTS = {
  note: { title: "Note", surface: "bg-accent-subtle" },
  tip: { title: "Tip", surface: "bg-accent-subtle" },
  warning: { title: "Important", surface: "bg-warning/10" },
};

export const DocsCallout: React.FC<DocsCalloutProps> = ({ type = "note", title, children }) => {
  const callout = CALLOUTS[type];

  return (
    <aside className={`mt-5 rounded-lg px-4 py-3 text-sm text-text-secondary ${callout.surface}`}>
      <strong className="block font-semibold text-text-primary">{title ?? callout.title}</strong>
      {children}
    </aside>
  );
};
