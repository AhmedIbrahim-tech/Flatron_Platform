import React from "react";
import { Link, useLocation } from "react-router-dom";
import { DOC_SECTIONS } from "../docs-data";
import { Search } from "lucide-react";

interface DocsSidebarProps {
  onItemClick?: () => void;
  onSearch: () => void;
}

export const DocsSidebar: React.FC<DocsSidebarProps> = ({
  onItemClick,
  onSearch,
}) => {
  const location = useLocation();

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={onSearch}
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm text-text-muted transition-colors hover:border-accent/40 hover:text-text-primary"
      >
        <span className="flex items-center gap-2">
          <Search className="h-3.5 w-3.5" />
          <span>Search docs</span>
        </span>
        <kbd
          aria-hidden="true"
          className="hidden rounded border border-border-subtle bg-surface-secondary px-1.5 py-0.5 font-mono text-xs sm:inline-flex"
        >
          Ctrl/⌘ K
        </kbd>
      </button>

      <div>
        <Link
          to="/docs"
          onClick={onItemClick}
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
            location.pathname === "/docs" || location.pathname === "/docs/"
              ? "bg-accent-subtle text-accent"
              : "text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
          }`}
        >
          <span>Overview</span>
        </Link>
      </div>

      {DOC_SECTIONS.map((section) => (
        <div key={section.title} className="space-y-1.5">
          <div className="px-3 text-sm font-semibold">
            {section.title}
          </div>
          <nav aria-label={section.title} className="flex flex-col space-y-0.5">
            {section.pages.map((page) => {
              const href = `/docs/${page.slug}`;
              const isActive = location.pathname === href;
              return (
                <Link
                  key={page.slug}
                  to={href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={onItemClick}
                  className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-sm transition-colors ${
                    isActive
                      ? "bg-accent-subtle font-medium text-accent"
                      : "text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
                  }`}
                >
                  <span>{page.title}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      ))}
    </div>
  );
};
