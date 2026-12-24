import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Menu,
  ArrowUpRight,
  Terminal,
  Layers,
  Sun,
  Moon,
  Workflow,
  Boxes,
  Sliders,
  HelpCircle,
  BookOpen,
} from "lucide-react";
import { GithubIcon, NpmIcon } from "@/shared/components/icons";
import { Modal } from "@/shared/components/ui/Modal";
import { useTheme } from "@/shared/hooks/useTheme";

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();

  const isBuilderActive = location.pathname === "/builder";
  const isFeaturesActive = location.pathname.startsWith("/feature");
  const isModulesActive = location.pathname.startsWith("/modules");
  const isWhyActive = location.pathname === "/why-flatron";
  const isDocsActive = location.pathname.startsWith("/docs");

  const navItems = [
    {
      label: "Stack Builder",
      href: "/builder",
      active: isBuilderActive,
      icon: <Sliders className="h-3.5 w-3.5" />,
    },
    {
      label: "Feature Builder",
      href: "/features",
      active: isFeaturesActive,
      icon: <Workflow className="h-3.5 w-3.5" />,
    },
    {
      label: "Modules",
      href: "/modules",
      active: isModulesActive,
      icon: <Boxes className="h-3.5 w-3.5" />,
    },
    {
      label: "Why Flatron",
      href: "/why-flatron",
      active: isWhyActive,
      icon: <HelpCircle className="h-3.5 w-3.5" />,
    },
    {
      label: "Docs",
      href: "/docs",
      active: isDocsActive,
      icon: <BookOpen className="h-3.5 w-3.5" />,
    },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border-subtle bg-surface/90 backdrop-blur-md transition-colors duration-150">
      <div className="app-container flex h-14 items-center justify-between">
        {/* Brand & Desktop Navigation */}
        <div className="flex items-center gap-6 lg:gap-8">
          <Link to="/" className="group flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-secondary border border-border-subtle text-accent shadow-xs group-hover:border-accent/50 group-hover:bg-accent/10 transition-all">
              <Layers className="h-4 w-4" />
            </div>
            <div className="flex flex-col">
              <span className="font-heading text-base font-bold tracking-tight text-text-primary">
                Flatron
              </span>
              <span className="hidden sm:inline-block text-[10px] font-mono text-text-muted -mt-0.5 leading-none">
                Platform
              </span>
            </div>
          </Link>

          {/* Desktop Nav Items */}
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const activeClass = item.active
                ? "bg-accent/10 text-accent font-semibold shadow-xs border border-accent/25"
                : "text-text-secondary hover:text-text-primary hover:bg-surface-secondary border border-transparent";

              return (
                <Link
                  key={item.label}
                  to={item.href}
                  aria-current={item.active ? "page" : undefined}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${activeClass}`}
                >
                  <span className={item.active ? "text-accent" : "text-text-muted"}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right side tools: Quick CLI badge, Theme Toggle, External links */}
        <div className="hidden items-center gap-2.5 md:flex">
          {/* Quick CLI Pill */}
          <div className="flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-secondary px-2.5 py-1 font-mono text-xs text-text-secondary shadow-xs">
            <Terminal className="h-3.5 w-3.5 text-accent" />
            <span className="text-text-muted">npx</span>
            <span className="text-text-primary font-semibold">flatron</span>
          </div>

          <div className="h-4 w-px bg-border-subtle mx-1" />

          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-surface-secondary text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-all cursor-pointer shadow-xs"
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-warning" />
            ) : (
              <Moon className="h-4 w-4 text-info" />
            )}
          </button>

          {/* GitHub Repo Link */}
          <a
            href="https://github.com/AhmedIbrahim-tech/flatron"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-secondary px-2.5 py-1.5 text-xs font-medium text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-all shadow-xs"
            aria-label="GitHub Repository"
          >
            <GithubIcon className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">GitHub</span>
            <ArrowUpRight className="h-3 w-3 text-text-muted" />
          </a>

          {/* npm Package Link */}
          <a
            href="https://www.npmjs.com/package/flatron"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-secondary px-2.5 py-1.5 text-xs font-medium text-text-secondary hover:bg-surface-hover hover:text-accent transition-all shadow-xs"
            aria-label="npm Package"
          >
            <NpmIcon className="h-3.5 w-3.5 text-accent" />
            <span className="hidden lg:inline">npm</span>
            <ArrowUpRight className="h-3 w-3 text-text-muted" />
          </a>
        </div>

        {/* Mobile menu and theme toggle */}
        <div className="flex items-center gap-1.5 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border-subtle bg-surface-secondary text-text-secondary hover:text-text-primary"
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-warning" />
            ) : (
              <Moon className="h-4 w-4 text-info" />
            )}
          </button>

          <button
            onClick={() => setMobileMenuOpen(true)}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={mobileMenuOpen}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border-subtle bg-surface-secondary text-text-secondary hover:text-text-primary"
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <Modal
          title="Menu"
          placement="top"
          onClose={() => setMobileMenuOpen(false)}
        >
          <nav aria-label="Main" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.href}
                aria-current={item.active ? "page" : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  item.active
                    ? "bg-accent/10 text-accent font-semibold"
                    : "text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
                }`}
              >
                <span className={item.active ? "text-accent" : "text-text-muted"}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            ))}

            <div className="mt-2 flex items-center justify-between border-t border-border-subtle pt-3 text-xs text-text-secondary">
              <a
                href="https://github.com/AhmedIbrahim-tech/flatron"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 hover:text-text-primary"
              >
                <GithubIcon className="h-4 w-4" />
                <span>GitHub</span>
              </a>
              <a
                href="https://www.npmjs.com/package/flatron"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 hover:text-accent"
              >
                <NpmIcon className="h-3.5 w-3.5 text-accent" />
                <span>npm</span>
              </a>
            </div>
          </nav>
        </Modal>
      )}
    </header>
  );
};
