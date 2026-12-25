import React from "react";
import type { ReactNode } from "react";

interface DocsSectionProps {
  id: string;
  title: ReactNode;
  children: ReactNode;
}

export const DocsSection: React.FC<DocsSectionProps> = ({ id, title, children }) => (
  <section id={id}>
    <h2 id={`${id}-title`}>{title}</h2>
    {children}
  </section>
);
