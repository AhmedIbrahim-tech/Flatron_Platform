/** Shown while the first page's code loads; later navigations keep the old page. */
export function PageFallback() {
  return (
    <div
      role="status"
      className="flex min-h-[60vh] items-center justify-center text-sm text-text-muted"
    >
      Loading…
    </div>
  );
}
