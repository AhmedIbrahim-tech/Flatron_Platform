const SIZES = {
  sm: "px-3 py-1.5 text-xs font-medium gap-1.5 rounded-lg min-h-[32px]",
  md: "px-3.5 py-2 text-xs font-semibold gap-2 rounded-lg min-h-[38px]",
};

const VARIANTS = {
  primary:
    "bg-accent-solid text-white hover:bg-accent-solid-hover active:scale-[0.985] border border-accent-solid shadow-sm transition-all duration-150",
  secondary:
    "bg-surface-secondary text-text-primary hover:bg-surface-hover hover:border-border-hover active:scale-[0.985] border border-border-subtle shadow-sm transition-all duration-150",
};

export type ButtonVariant = keyof typeof VARIANTS;
export type ButtonSize = keyof typeof SIZES;

export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
): string {
  return `inline-flex items-center justify-center cursor-pointer select-none font-heading disabled:opacity-40 disabled:cursor-not-allowed ${SIZES[size]} ${VARIANTS[variant]}`;
}
