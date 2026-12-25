import React, { type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface CollapsibleSectionProps {
  id: string;
  title: string;
  summaryBadges?: string[];
  expanded: boolean;
  onToggle: () => void;
  notIncluded?: boolean;
  notIncludedMessage?: string;
  onIncludeAction?: () => void;
  actionText?: string;
  badge?: ReactNode;
  children: ReactNode;
}

export const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  id,
  title,
  summaryBadges = [],
  expanded,
  onToggle,
  notIncluded = false,
  notIncludedMessage,
  onIncludeAction,
  actionText = "Switch to Full Stack",
  badge,
  children,
}) => {
  if (notIncluded) {
    return (
      <section className="rounded-lg border border-border-subtle bg-surface/50 p-4 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div>
              <h2 className="text-xs font-semibold text-text-muted">
                {title}
              </h2>
              <p className="text-xs text-text-muted">
                {notIncludedMessage || "Not included in this project mode."}
              </p>
            </div>
          </div>

          {onIncludeAction ? (
            <button
              type="button"
              onClick={onIncludeAction}
              className="inline-flex items-center justify-center rounded-lg border border-border-subtle bg-surface-secondary px-3 py-1.5 text-xs font-semibold text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors cursor-pointer self-start sm:self-auto"
            >
              {actionText}
            </button>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-border-subtle bg-surface transition-colors duration-150">
      <div className="relative flex items-center justify-between gap-3 rounded-lg p-4 transition-colors hover:bg-surface-hover/50 sm:p-5">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="flex">
                <button
                  type="button"
                  onClick={onToggle}
                  aria-expanded={expanded}
                  aria-controls={expanded ? id : undefined}
                  aria-describedby={summaryBadges.length > 0 ? `${id}-summary` : undefined}
                  className="cursor-pointer text-left text-base font-semibold text-text-primary after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-accent"
                >
                  {title}
                </button>
              </h2>
              {badge}
            </div>

            {summaryBadges.length > 0 && (
              <div
                id={`${id}-summary`}
                className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-text-secondary"
              >
                {summaryBadges.map((item, idx) => (
                  <React.Fragment key={idx}>
                    <span className="inline-block truncate max-w-[240px] text-text-secondary text-xs">
                      {item}
                    </span>
                    {idx < summaryBadges.length - 1 && (
                      <span className="text-text-muted select-none">·</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>
        </div>

        <div aria-hidden="true" className="flex items-center gap-2 shrink-0">
          <span className="text-text-muted">
            {expanded ? (
              <ChevronUp className="h-5 w-5" />
            ) : (
              <ChevronDown className="h-5 w-5" />
            )}
          </span>
        </div>
      </div>

      {expanded && (
        <div
          id={id}
          className="space-y-6 px-4 pb-5 sm:px-5"
        >
          {children}
        </div>
      )}
    </section>
  );
};
