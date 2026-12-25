import { useId, type ReactNode } from "react";

interface ToggleCardProps {
  checked: boolean;
  onToggle: () => void;
  icon: ReactNode;
  title: string;
  description?: string;
}

export function ToggleCard({
  checked,
  onToggle,
  icon,
  title,
  description,
}: ToggleCardProps) {
  const descriptionId = useId();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={title}
      aria-describedby={description ? descriptionId : undefined}
      onClick={onToggle}
      className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 text-left text-sm text-text-primary"
    >
      <span className="flex items-center gap-2.5">
        <span className="shrink-0 text-text-muted">{icon}</span>
        <span>
          <span className="font-medium">{title}</span>
          {description && (
            <span
              id={descriptionId}
              className="mt-0.5 block text-xs text-text-muted"
            >
              {description}
            </span>
          )}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`flex h-5 w-9 shrink-0 items-center rounded-full border p-0.5 transition-colors ${
          checked
            ? "justify-end border-accent-solid bg-accent-solid"
            : "border-border-strong bg-surface"
        }`}
      >
        <span className={`h-3.5 w-3.5 rounded-full ${checked ? "bg-white" : "bg-border-strong"}`} />
      </span>
    </button>
  );
}
