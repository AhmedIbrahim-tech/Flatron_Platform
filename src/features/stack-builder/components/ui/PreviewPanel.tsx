import type { ReactNode } from "react";

export function PreviewPanel({
  id,
  labelledBy,
  header,
  children,
}: {
  id: string;
  labelledBy: string;
  header: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-border-subtle bg-surface">
      {header}
      <div
        id={id}
        role="tabpanel"
        aria-labelledby={labelledBy}
        tabIndex={0}
        className="max-h-[min(34rem,75vh)] overflow-auto"
      >
        {children}
      </div>
    </div>
  );
}
