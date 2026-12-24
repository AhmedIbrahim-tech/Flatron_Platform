import { useMatches } from "react-router-dom";
import { usePageMeta, type PageMeta } from "@/shared/hooks/usePageMeta";

function ApplyMeta({ meta }: { meta: PageMeta }) {
  usePageMeta(meta);
  return null;
}

export function RouteMeta() {
  const meta = useMatches().at(-1)?.handle as PageMeta | undefined;
  return meta ? <ApplyMeta meta={meta} /> : null;
}
