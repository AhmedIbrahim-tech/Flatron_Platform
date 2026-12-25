import React from "react";
import { Link } from "react-router-dom";

interface DocsCardProps {
  title: string;
  description: string;
  href: string;
}

export const DocsCard: React.FC<DocsCardProps> = ({ title, description, href }) => {
  return (
    <li>
      <Link
        to={href}
        className="group grid gap-x-6 gap-y-1 px-1 py-4 text-sm hover:bg-surface-hover sm:grid-cols-[12rem_1fr]"
      >
        <span className="text-base font-semibold text-text-primary group-hover:text-accent">
          {title}
        </span>
        <span className="text-text-secondary">{description}</span>
      </Link>
    </li>
  );
};
