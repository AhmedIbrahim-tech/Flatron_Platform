import { useRef, type KeyboardEvent, type ReactNode } from "react";

type BuilderTabItem<T extends string> = {
  id: T;
  label: string;
  icon?: ReactNode;
};

export function BuilderTabs<T extends string>({
  tabs,
  active,
  onChange,
  label,
  idPrefix,
  trailing,
  onDark = false,
}: {
  tabs: BuilderTabItem<T>[];
  active: T;
  onChange: (id: T) => void;
  label: string;
  idPrefix: string;
  trailing?: ReactNode;
  onDark?: boolean;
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
    <div className={`flex items-center justify-between gap-2 border-b pr-1 ${
        onDark ? "border-(--bg-code-border)" : "border-border-subtle"
      }`}>
      <div
        role="tablist"
        aria-label={label}
        className="flex min-w-0 flex-1 overflow-x-auto px-1"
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
              className={`flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 px-3 text-sm outline-offset-[-3px] transition-colors ${
                selected
                  ? `font-medium underline decoration-accent decoration-2 underline-offset-8 ${onDark ? "text-code" : "text-text-primary"}`
                  : onDark
                    ? "text-code-muted hover:text-code"
                    : "text-text-muted hover:text-text-primary"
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
