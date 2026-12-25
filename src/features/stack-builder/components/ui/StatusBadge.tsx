import type { ReactNode } from "react";
import { ShieldCheck, AlertOctagon } from "lucide-react";

export function StatusBadge({
  valid,
  children,
}: {
  valid: boolean;
  children: ReactNode;
}) {
  if (valid) {
    return (
      <div className="flex items-center gap-2 text-sm text-success">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        <span className="font-medium">{children}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm text-danger">
      <AlertOctagon className="h-4 w-4 shrink-0" />
      <span className="font-medium">{children}</span>
    </div>
  );
}
