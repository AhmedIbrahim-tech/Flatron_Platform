import React from "react";
import { Link } from "react-router-dom";
import { NAV_ITEMS, PACKAGE_URL, REPOSITORY_URL } from "./navigation";

const EXTERNAL_LINKS = [
  { label: "GitHub", href: REPOSITORY_URL },
  { label: "npm", href: PACKAGE_URL },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ahmedeprahim/" },
];

const linkClass = "text-text-secondary hover:text-accent hover:underline";

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-border-subtle bg-surface py-8 text-sm text-text-muted">
      <div className="app-container flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <p>
          <span className="font-semibold text-text-primary">Flatron</span> is MIT
          licensed.
          <br />
          Created by Ahmed Ibrahim.
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {NAV_ITEMS.map(({ label, href }) => (
            <li key={href}>
              <Link to={href} className={linkClass}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {EXTERNAL_LINKS.map(({ label, href }) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
};
