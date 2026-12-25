import { useLayoutEffect, type RefObject } from "react";
import { useLocation } from "react-router-dom";

export function ScrollToTop({ focusedPathRef }: { focusedPathRef: RefObject<string> }) {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    const heading = document.querySelector<HTMLElement>("#main h1");
    if (focusedPathRef.current !== pathname && heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      if (document.activeElement === heading) focusedPathRef.current = pathname;
    }

    const target = hash && document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
  }, [pathname, hash, focusedPathRef]);

  return null;
}
