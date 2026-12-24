import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button } from "@/shared/components/ui/Button";

/** A release replaces hashed files, so an open tab can ask for one that is gone. */
function isStaleBuildError(error: unknown): boolean {
  return (
    error instanceof Error &&
    /dynamically imported module|importing a module script|preload CSS/i.test(
      error.message,
    )
  );
}

export function ErrorPanel({ error }: { error: unknown }) {
  const isStaleBuild = isStaleBuildError(error);

  return (
    <section
      role="alert"
      className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 py-16 text-center"
    >
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-danger/30 bg-danger/10 text-danger">
        <AlertTriangle className="h-6 w-6" />
      </span>
      <h1 className="font-heading text-2xl font-bold tracking-tight text-text-primary">
        {isStaleBuild ? "This page could not be loaded" : "Something went wrong"}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-text-secondary">
        {isStaleBuild
          ? "Check your connection, or reload to get the latest version of the site."
          : "This page ran into an unexpected error. Reload it, or start again from the home page."}
      </p>
      {import.meta.env.DEV && error instanceof Error && (
        <pre className="mt-4 max-w-full overflow-x-auto rounded-lg border border-border-subtle bg-surface p-3 text-left font-mono text-xs text-text-muted">
          {error.message}
        </pre>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button
          icon={<RotateCcw className="h-4 w-4" />}
          onClick={() => window.location.reload()}
        >
          Reload page
        </Button>
        {/* A full load, not a client navigation: the app itself may be broken. */}
        <Button
          variant="secondary"
          icon={<Home className="h-4 w-4" />}
          onClick={() => window.location.assign("/")}
        >
          Home
        </Button>
      </div>
    </section>
  );
}
