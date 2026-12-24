import React from "react";
import { Link, useLocation } from "react-router-dom";
import { DOC_SECTIONS } from "../docs-data";
import { BookOpen, Search, Sparkles } from "lucide-react";

export interface DocsSidebarProps {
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
        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface px-3 py-2 text-xs text-text-muted shadow-xs transition-all hover:border-accent/40 hover:text-text-primary"
      >
        <span className="flex items-center gap-2">
          <Search className="h-3.5 w-3.5" />
          <span>Search docs...</span>
        </span>
        <kbd className="hidden rounded border border-border-subtle bg-surface-secondary px-1.5 py-0.5 font-mono text-[10px] sm:inline-flex">
          Ctrl/⌘ K
        </kbd>
      </button>

      {/* Docs Start Here Link */}
      <div>
        <Link
          to="/docs"
          onClick={onItemClick}
          className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
            location.pathname === "/docs" || location.pathname === "/docs/"
              ? "bg-accent/10 text-accent border border-accent/25 shadow-xs"
              : "text-text-secondary hover:bg-surface-secondary hover:text-text-primary border border-transparent"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Documentation Overview</span>
        </Link>
      </div>

      {/* Structured Sections */}
      {DOC_SECTIONS.map((section) => (
        <div key={section.title} className="space-y-1.5">
          <div className="px-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-text-muted">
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
                  className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-xs transition-all ${
                    isActive
                      ? "bg-accent/10 font-semibold text-accent border border-accent/25 shadow-xs"
                      : "text-text-secondary hover:bg-surface-secondary hover:text-text-primary border border-transparent font-medium"
                  }`}
                >
                  <span>{page.title}</span>
                  {page.slug === "feature-vs-module" && (
                    <span className="flex items-center gap-0.5 rounded bg-accent/15 px-1 py-0.2 text-[9px] font-mono font-bold text-accent">
                      <Sparkles className="h-2.5 w-2.5" />
                      Key
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      ))}
    </div>
  );
};
