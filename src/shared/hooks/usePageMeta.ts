import { useEffect } from "react";

export const SITE_URL = "https://flatron.vercel.app";

export interface PageMeta {
  title: string;
  description: string;
  /** Canonical path, when the same page is reachable from more than one URL. */
  path: string;
  noIndex?: boolean;
}

function setAttribute(selector: string, name: string, value: string) {
  document.head.querySelector(selector)?.setAttribute(name, value);
}

/** Keeps the tags already present in index.html in step with the current page. */
export function usePageMeta({ title, description, path, noIndex }: PageMeta) {
  useEffect(() => {
    const url = `${SITE_URL}${path}`;
    document.title = title;
    setAttribute('link[rel="canonical"]', "href", url);
    setAttribute('meta[property="og:url"]', "content", url);
    setAttribute('meta[name="robots"]', "content", noIndex ? "noindex" : "index, follow");
    for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) {
      setAttribute(selector, "content", title);
    }
    for (const selector of [
      'meta[name="description"]',
      'meta[property="og:description"]',
      'meta[name="twitter:description"]',
    ]) {
      setAttribute(selector, "content", description);
    }
  }, [title, description, path, noIndex]);
}
