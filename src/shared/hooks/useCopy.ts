import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

/**
 * Copies text and reports the result. The toast region is `aria-live`, so the
 * outcome is announced to screen readers as well as shown.
 */
export function useCopy(successMessage = "Copied to clipboard") {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        toast.error("Could not copy. Select the text and copy it manually.");
        return;
      }
      setCopied(true);
      toast.success(successMessage);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    },
    [successMessage],
  );

  return { copied, copy };
}
