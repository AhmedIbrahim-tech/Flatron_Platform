import { useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Search } from "lucide-react";
import { Modal } from "@/shared/components/ui/Modal";
import { DOC_SEARCH_INDEX } from "../docs-data";

function searchDocs(query: string) {
  const text = query.toLowerCase().trim();
  if (!text) return DOC_SEARCH_INDEX.slice(0, 4);
  return DOC_SEARCH_INDEX.filter((entry) =>
    [entry.title, entry.description, ...entry.keywords, ...entry.headings].some(
      (value) => value.toLowerCase().includes(text),
    ),
  );
}

export const DocsSearch: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [query, setQuery] = useState("");
  const results = searchDocs(query);

  return (
    <Modal title="Search documentation" placement="top" onClose={onClose}>
      <div className="flex items-center gap-3 rounded-lg border border-border-subtle bg-surface-secondary px-3 focus-within:border-accent">
        <Search className="h-4 w-4 shrink-0 text-accent" />
        <input
          data-autofocus
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search documentation"
          placeholder="Search guides, concepts, commands..."
          className="w-full bg-transparent py-2.5 text-sm text-text-primary placeholder:text-text-muted"
        />
      </div>

      <p role="status" className="mt-3 text-xs text-text-muted">
        {query.trim()
          ? `${results.length} ${results.length === 1 ? "result" : "results"} for "${query.trim()}"`
          : "Suggested pages"}
      </p>

      <ul className="mt-2 divide-y divide-border-subtle">
        {results.map((result) => (
          <li key={result.slug}>
            <Link
              to={result.href}
              onClick={onClose}
              className="group flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-surface-secondary"
            >
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-surface-secondary text-accent">
                <FileText className="h-3.5 w-3.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="font-heading text-xs font-bold text-text-primary group-hover:text-accent">
                    {result.title}
                  </span>
                  <span className="font-mono text-[10px] text-text-muted">
                    {result.section}
                  </span>
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-text-secondary">
                  {result.description}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Modal>
  );
};
