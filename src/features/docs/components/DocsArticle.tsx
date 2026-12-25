import React, { type ReactNode } from "react";
import { DOC_PAGES } from "../docs-data";
import { DocsNextPrevious } from "./DocsNextPrevious";
import { DocsPageHeader } from "./DocsPageHeader";
import { DocsToc } from "./DocsToc";

interface DocsArticleProps {
  slug: string;
  children: ReactNode;
}

export const DocsArticle: React.FC<DocsArticleProps> = ({ slug, children }) => {
  const { title, description, toc, previous, next } = DOC_PAGES[slug];

  return (
    <div className="flex w-full items-start gap-10">
      <div className="docs-prose min-w-0 flex-1">
        <DocsPageHeader title={title} description={description} />
        {children}
        <DocsNextPrevious previous={previous} next={next} />
      </div>
      <DocsToc items={toc} />
    </div>
  );
};
