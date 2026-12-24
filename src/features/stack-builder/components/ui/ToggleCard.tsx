import { useId, type ReactNode } from "react";

export interface ToggleCardProps {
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
      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 text-left text-xs transition-all ${
        checked
          ? "border-accent/80 bg-accent-subtle text-text-primary shadow-xs ring-1 ring-accent/30"
          : "border-border-subtle bg-surface-secondary text-text-secondary hover:border-border-hover hover:bg-surface-hover hover:text-text-primary"
      }`}
    >
      <span className="flex items-center gap-2.5">
        <span className="shrink-0 text-accent">{icon}</span>
        <span>
          <span className="font-heading font-semibold">{title}</span>
          {description && (
            <span
              id={descriptionId}
              className="mt-0.5 block text-[11px] text-text-muted"
            >
              {description}
            </span>
          )}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
          checked
            ? "bg-accent-solid text-white"
            : "border border-border-subtle bg-surface text-text-muted"
        }`}
      >
        {checked ? "ON" : "OFF"}
      </span>
    </button>
  );
}
