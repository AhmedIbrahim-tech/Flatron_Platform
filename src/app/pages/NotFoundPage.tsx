import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Terminal } from "lucide-react";
import { buttonClasses } from "@/shared/components/ui/button-classes";
import { usePageMeta } from "@/shared/hooks/usePageMeta";

export const NotFoundPage: React.FC = () => {
  usePageMeta({
    title: "Page not found — Flatron",
    description: "The requested page does not exist.",
    path: "/",
    noIndex: true,
  });

  return (
    <section className="relative min-h-[calc(100vh-4rem-14rem)] flex items-center justify-center py-20 overflow-hidden animate-fade-in-up">
      <div className="relative mx-auto max-w-md px-4 text-center">
        {/* Large 404 Display */}
        <div className="font-mono text-6xl font-bold tracking-tight text-accent sm:text-7xl">
          404
        </div>

        {/* Heading */}
        <h1 className="mt-4 font-heading text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Page not found
        </h1>

        {/* Short Description */}
        <p className="mt-2 text-sm text-text-secondary leading-relaxed">
          The requested page or route does not exist.
        </p>

        {/* Action Buttons */}
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link to="/" className={buttonClasses()}>
            <ArrowLeft className="h-4 w-4 shrink-0" />
            Back to Home
          </Link>
          <Link to="/builder" className={buttonClasses("secondary")}>
            <Terminal className="h-4 w-4 shrink-0" />
            Visual Builder
          </Link>
        </div>
      </div>
    </section>
  );
};
