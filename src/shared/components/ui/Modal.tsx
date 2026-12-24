import { useEffectEvent, useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export interface ModalProps {
  title: string;
  description?: string;
  /** Hide the visible heading when the content already introduces itself. */
  hideHeader?: boolean;
  placement?: "center" | "top";
  onClose: () => void;
  children: ReactNode;
  className?: string;
}

/**
 * Built on the native modal `<dialog>`: the browser makes the page behind it
 * inert, keeps focus inside, handles Escape, and returns focus on close.
 * Mark the control that should receive focus first with `data-autofocus`.
 */
export function Modal({
  title,
  description,
  hideHeader = false,
  placement = "center",
  onClose,
  children,
  className = "max-w-lg",
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const requestClose = useEffectEvent(onClose);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();

    const handleCancel = (event: Event) => {
      event.preventDefault();
      requestClose();
    };
    const handleClick = (event: MouseEvent) => {
      // The dialog has no padding, so only the backdrop targets it directly.
      if (event.target === dialog) requestClose();
    };
    dialog.addEventListener("cancel", handleCancel);
    dialog.addEventListener("mousedown", handleClick);
    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      dialog.removeEventListener("mousedown", handleClick);
      dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-modal="true"
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      className={`w-[calc(100%-2rem)] overflow-hidden rounded-2xl border border-border-subtle bg-surface p-0 text-text-primary shadow-modal backdrop:bg-black/60 ${
        placement === "center" ? "m-auto" : "mx-auto mt-16 mb-auto"
      } ${className}`}
    >
      <div className="max-h-[85vh] overflow-y-auto p-5 sm:p-6">
        <div
          className={
            hideHeader
              ? "sr-only"
              : "mb-4 flex items-start justify-between gap-4 border-b border-border-subtle pb-3.5"
          }
        >
          <div>
            <h2
              id={`${id}-title`}
              className="font-heading text-base font-bold text-text-primary"
            >
              {title}
            </h2>
            {description && (
              <p
                id={`${id}-description`}
                className="mt-0.5 text-xs text-text-muted"
              >
                {description}
              </p>
            )}
          </div>
          {!hideHeader && (
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${title}`}
              className="cursor-pointer rounded-lg p-1.5 text-text-muted transition-all hover:bg-surface-secondary hover:text-text-primary"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
        {children}
      </div>
    </dialog>
  );
}
