import { useMatches } from "react-router-dom";
import { usePageMeta, type PageMeta } from "@/shared/hooks/usePageMeta";

function ApplyMeta({ meta }: { meta: PageMeta }) {
  usePageMeta(meta);
  return null;
}

/** Applies the metadata declared in the matched route's `handle`, if any. */
export function RouteMeta() {
  const meta = useMatches().at(-1)?.handle as PageMeta | undefined;
  return meta ? <ApplyMeta meta={meta} /> : null;
}
