import React, { useEffect, useState } from "react";
import type { DocTocItem } from "../types";

interface DocsTocProps {
  items: DocTocItem[];
}

export const DocsToc: React.FC<DocsTocProps> = ({ items }) => {
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    if (items.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries.find((entry) => entry.isIntersecting);
        if (visibleEntry) {
          setActiveId(visibleEntry.target.id);
        }
      },
      {
        rootMargin: "-80px 0% -60% 0%",
        threshold: 0.1,
      },
    );

    items.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [items]);

  if (!items || items.length === 0) return null;

  return (
    <nav
      aria-label="Table of contents"
      className="sticky top-20 hidden xl:block w-56 shrink-0 py-2"
    >
      <div className="flex items-center gap-1.5 mb-3 text-sm font-semibold">
        <span>On this page</span>
      </div>
      <ul className="space-y-1.5 text-sm">
        {items.map((item) => {
          const isActive = activeId === item.id;
          return (
            <li key={item.id} className={item.level === 3 ? "pl-3" : ""}>
              <a
                href={`#${item.id}`}
                onClick={() => setActiveId(item.id)}
                className={`block py-0.5 transition-colors ${
                  isActive
                    ? "font-medium text-accent"
                    : "text-text-muted hover:text-text-primary"
                }`}
              >
                {item.title}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
