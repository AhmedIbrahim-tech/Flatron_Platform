import React from "react";
import { Link } from "react-router-dom";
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
    <section className="app-container py-16 sm:py-24">
      <h1 className="text-3xl sm:text-4xl">Page not found</h1>
      <p className="mt-3 max-w-md text-base text-text-secondary">
        Nothing lives at this address. It may have moved, or the link may be
        mistyped.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/" className={buttonClasses()}>
          Go to the home page
        </Link>
        <Link to="/docs" className={buttonClasses("secondary")}>
          Open the docs
        </Link>
      </div>
    </section>
  );
};
