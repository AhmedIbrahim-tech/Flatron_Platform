import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

/**
 * On navigation, scrolls to the hash target or the top of the page and moves
 * focus to the new content, so keyboard and screen-reader users start there.
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname;
      document.getElementById("main")?.focus({ preventScroll: true });
    }

    const target = hash && document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
  }, [pathname, hash]);

  return null;
}
