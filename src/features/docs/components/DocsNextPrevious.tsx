import React from "react";
import { Link } from "react-router-dom";
import type { DocNavigationLink } from "../types";

interface DocsNextPreviousProps {
  previous?: DocNavigationLink;
  next?: DocNavigationLink;
}

const PageLink = ({ label, link }: { label: string; link: DocNavigationLink }) => (
  <Link to={link.href} className="group block py-1">
    <span className="block text-xs text-text-muted">{label}</span>
    <span className="text-base font-semibold text-accent group-hover:underline group-hover:underline-offset-4">
      {link.title}
    </span>
  </Link>
);

export const DocsNextPrevious: React.FC<DocsNextPreviousProps> = ({ previous, next }) => {
  if (!previous && !next) return null;

  return (
    <nav
      aria-label="More pages"
      className="mt-12 flex flex-wrap justify-between gap-x-8 gap-y-3 border-t border-border-main pt-5"
    >
      {previous && <PageLink label="Previous" link={previous} />}
      {next && (
        <div className="ml-auto text-right">
          <PageLink label="Next" link={next} />
        </div>
      )}
    </nav>
  );
};
