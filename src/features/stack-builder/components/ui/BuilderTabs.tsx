import { useRef, type KeyboardEvent, type ReactNode } from "react";

export type BuilderTabItem<T extends string> = {
  id: T;
  label: string;
  icon?: ReactNode;
};

/** Tabs and their panel are linked by ids derived from `idPrefix`. */
export function BuilderTabs<T extends string>({
  tabs,
  active,
  onChange,
  label,
  idPrefix,
  trailing,
}: {
  tabs: BuilderTabItem<T>[];
  active: T;
  onChange: (id: T) => void;
  label: string;
  idPrefix: string;
  trailing?: ReactNode;
}) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const target = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    buttons.current[target]?.focus();
    onChange(tabs[target].id);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-surface-secondary px-3.5 py-2.5">
      <div
        role="tablist"
        aria-label={label}
        className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto p-0.5"
      >
        {tabs.map((tab, index) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={(element) => {
                buttons.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`${idPrefix}-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${idPrefix}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition-all duration-150 ${
                selected
                  ? "border-border-subtle bg-surface font-bold text-text-primary shadow-xs"
                  : "border-transparent text-text-muted hover:bg-surface/50 hover:text-text-primary"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
      {trailing ? <div className="shrink-0">{trailing}</div> : null}
    </div>
  );
}
