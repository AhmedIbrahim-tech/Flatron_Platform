import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { BookOpen, Menu } from "lucide-react";
import { Modal } from "@/shared/components/ui/Modal";
import { usePageMeta } from "@/shared/hooks/usePageMeta";
import { DOC_PAGES } from "../docs-data";
import { DocsSearch } from "./DocsSearch";
import { DocsSidebar } from "./DocsSidebar";

const DOCS_HOME = {
  title: "Documentation",
  description:
    "Guides for creating projects, generating features and installing modules with Flatron.",
};

export const DocsLayout: React.FC = () => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const slug = useLocation().pathname.replace(/^\/docs\/?/, "").replace(/\/$/, "");
  const page = DOC_PAGES[slug] ?? DOCS_HOME;

  usePageMeta({
    title: `${page.title} — Flatron Docs`,
    description: page.description,
    path: slug ? `/docs/${slug}` : "/docs",
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setMobileNavOpen(false);
        setSearchOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const openSearch = () => {
    setMobileNavOpen(false);
    setSearchOpen(true);
  };

  return (
    <div className="relative min-h-[calc(100vh-3.5rem-8rem)] bg-page">
      <div className="sticky top-14 z-30 flex items-center justify-between border-b border-border-subtle bg-surface/95 px-4 py-2.5 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2 font-heading text-xs font-semibold text-text-primary">
          <BookOpen className="h-4 w-4 text-accent" />
          <span>Flatron Documentation</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={mobileNavOpen}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-secondary px-2.5 py-1.5 text-xs font-medium text-text-secondary hover:text-text-primary"
        >
          <Menu className="h-3.5 w-3.5" />
          <span>Docs Menu</span>
        </button>
      </div>

      {mobileNavOpen && (
        <Modal
          title="Documentation menu"
          placement="top"
          onClose={() => setMobileNavOpen(false)}
        >
          <DocsSidebar
            onItemClick={() => setMobileNavOpen(false)}
            onSearch={openSearch}
          />
        </Modal>
      )}

      {searchOpen && <DocsSearch onClose={() => setSearchOpen(false)} />}

      <div className="app-container py-8 lg:py-10">
        <div className="flex items-start gap-8 lg:gap-12">
          <aside className="sticky top-20 hidden max-h-[calc(100vh-6rem)] w-64 shrink-0 overflow-y-auto pr-2 lg:block">
            <DocsSidebar onSearch={openSearch} />
          </aside>
          <article className="w-full min-w-0 flex-1 animate-fade-in-up">
            <Outlet />
          </article>
        </div>
      </div>
    </div>
  );
};
