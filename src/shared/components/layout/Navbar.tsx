import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Moon, Sun } from "lucide-react";
import { GithubIcon, NpmIcon } from "@/shared/components/icons";
import { Modal } from "@/shared/components/ui/Modal";
import { useTheme } from "@/shared/hooks/useTheme";
import { NAV_ITEMS, PACKAGE_URL, REPOSITORY_URL } from "./navigation";

const iconButton =
  "flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary";

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const { isDark, toggleTheme } = useTheme();

  const items = NAV_ITEMS.map((item) => ({
    ...item,
    active: pathname.startsWith(item.href === "/features" ? "/feature" : item.href),
  }));

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border-subtle bg-surface">
      <div className="app-container flex h-14 items-center gap-8">
        <Link to="/" className="text-lg font-semibold text-text-primary">
          Flatron
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
          {items.map(({ label, href, active }) => (
            <Link
              key={href}
              to={href}
              aria-current={active ? "page" : undefined}
              className={`py-2 text-sm transition-colors ${
                active
                  ? "font-medium text-text-primary underline decoration-accent decoration-2 underline-offset-8"
                  : "text-text-secondary hover:text-accent"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="-mr-2.5 ml-auto flex items-center">
          <button
            type="button"
            onClick={toggleTheme}
            className={iconButton}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
          >
            {isDark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>
          <a
            href={REPOSITORY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`${iconButton} max-lg:hidden`}
            aria-label="GitHub Repository"
          >
            <GithubIcon className="h-4.5 w-4.5" />
          </a>
          <a
            href={PACKAGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`${iconButton} max-lg:hidden`}
            aria-label="npm Package"
          >
            <NpmIcon className="h-4.5 w-4.5" />
          </a>
          <button
            onClick={() => setMobileMenuOpen(true)}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={mobileMenuOpen}
            className={`${iconButton} lg:hidden`}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <Modal
          title="Menu"
          placement="top"
          onClose={() => setMobileMenuOpen(false)}
        >
          <nav aria-label="Main" className="divide-y divide-border-subtle text-base">
            {items.map(({ label, href, active }) => (
              <Link
                key={href}
                to={href}
                aria-current={active ? "page" : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className={`block py-3 ${active ? "font-semibold text-accent" : "text-text-primary"}`}
              >
                {label}
              </Link>
            ))}
            <a href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer" className="block py-3 text-text-secondary">
              GitHub
            </a>
            <a href={PACKAGE_URL} target="_blank" rel="noopener noreferrer" className="block py-3 text-text-secondary">
              npm
            </a>
          </nav>
        </Modal>
      )}
    </header>
  );
};
