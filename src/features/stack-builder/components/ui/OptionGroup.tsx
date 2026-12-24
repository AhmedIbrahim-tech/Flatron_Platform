import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import type { OptionDefinition } from "../../capabilities";
import type { StackConfiguration } from "../../types";

export interface OptionGroupProps<T extends string> {
  label: string;
  options: OptionDefinition<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Used to work out which options the current stack rules out, and why. */
  config: StackConfiguration;
  variant?: "pill" | "card";
  icons?: Partial<Record<T, ReactNode>>;
  className?: string;
}

const NEXT_KEYS = ["ArrowRight", "ArrowDown"];
const PREVIOUS_KEYS = ["ArrowLeft", "ArrowUp"];

/**
 * A single-choice group with native radio keyboard behaviour: one tab stop, and
 * arrow keys to move. Unavailable options stay reachable so that keyboard and
 * screen-reader users can find out why they are unavailable.
 */
export function OptionGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  config,
  variant = "pill",
  icons,
  className,
}: OptionGroupProps<T>) {
  const id = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const isCard = variant === "card";
  const selectedIndex = options.findIndex((option) => option.value === value);
  const tabStop = Math.max(selectedIndex, 0);

  const choose = (option: OptionDefinition<T>) => {
    const state = option.getDisabledState?.(config);
    if (state?.disabled) {
      if (state.reason) toast.info(state.reason);
      return;
    }
    if (option.value !== value) onChange(option.value);
  };

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const step = NEXT_KEYS.includes(event.key)
      ? 1
      : PREVIOUS_KEYS.includes(event.key)
        ? -1
        : 0;
    if (step === 0) return;
    event.preventDefault();
    const next = (index + step + options.length) % options.length;
    buttons.current[next]?.focus();
    if (!options[next].getDisabledState?.(config).disabled) {
      onChange(options[next].value);
    }
  };

  return (
    <div>
      <span
        id={`${id}-label`}
        className="mb-1.5 block text-xs font-semibold text-text-secondary"
      >
        {label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        className={
          className ??
          (isCard
            ? "relative grid grid-cols-1 gap-2.5 sm:grid-cols-2"
            : "relative flex flex-wrap items-center gap-1.5")
        }
      >
        {options.map((option, index) => {
          const { disabled, reason, badge } = option.getDisabledState?.(
            config,
          ) ?? { disabled: false };
          const selected = option.value === value;
          const reasonId = `${id}-reason-${index}`;
          const descriptionId = `${id}-description-${index}`;
          const describedBy = [
            isCard && descriptionId,
            disabled && reason && reasonId,
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <div key={option.value} className="group/option sm:relative">
              <button
                ref={(element) => {
                  buttons.current[index] = element;
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-disabled={disabled || undefined}
                aria-describedby={describedBy || undefined}
                aria-label={option.label}
                tabIndex={index === tabStop ? 0 : -1}
                onClick={() => choose(option)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className={`flex items-center justify-between gap-2 border text-left text-xs transition-all duration-150 ${
                  isCard
                    ? "h-full min-h-[3rem] w-full rounded-xl px-3.5 py-2.5"
                    : "min-h-[34px] rounded-lg px-3 py-1.5 font-medium"
                } ${
                  disabled
                    ? "cursor-not-allowed border-dashed border-border-main bg-surface text-text-muted"
                    : selected
                      ? "cursor-pointer border-accent/80 bg-accent-subtle font-semibold text-text-primary shadow-xs ring-1 ring-accent/30"
                      : "cursor-pointer border-border-subtle bg-surface-secondary text-text-secondary hover:border-border-hover hover:bg-surface-hover hover:text-text-primary"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  {icons?.[option.value] && (
                    <span
                      className={`shrink-0 ${selected ? "text-accent" : "text-text-muted"}`}
                    >
                      {icons[option.value]}
                    </span>
                  )}
                  <span className="min-w-0 font-heading">
                    <span className={isCard ? "font-semibold text-text-primary" : ""}>
                      {option.label}
                    </span>
                    {isCard && (
                      <span
                        id={descriptionId}
                        className="mt-0.5 block text-[11px] font-normal leading-tight text-text-muted"
                      >
                        {option.description}
                      </span>
                    )}
                  </span>
                  {badge && (
                    <span className="rounded bg-surface-raised px-1 py-0.5 font-mono text-[10px] text-text-muted">
                      {badge}
                    </span>
                  )}
                </span>
                {selected && (
                  <Check
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 text-accent"
                  />
                )}
              </button>

              {disabled && reason && (
                <span
                  id={reasonId}
                  role="tooltip"
                  className="pointer-events-none absolute bottom-full left-0 z-40 mb-2 hidden w-max max-w-[240px] rounded-lg border border-warning/40 bg-surface p-2 text-[11px] text-warning shadow-lg group-focus-within/option:block group-hover/option:block"
                >
                  {reason}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
