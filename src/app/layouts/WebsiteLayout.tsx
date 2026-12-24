import { Suspense, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { PageFallback } from "@/app/router/PageFallback";
import { RouteMeta } from "@/app/router/RouteMeta";
import { Navbar } from "@/shared/components/layout/Navbar";
import { Footer } from "@/shared/components/layout/Footer";
import { ScrollToTop } from "@/shared/components/layout/ScrollToTop";
import { FloatingScrollControls } from "@/shared/components/layout/FloatingScrollControls";

export function WebsiteLayout() {
  const focusedPathRef = useRef(useLocation().pathname);

  return (
    <div className="flex min-h-screen flex-col bg-page text-text-primary transition-colors duration-200">
      <a
        href="#main"
        className="sr-only z-[60] rounded-lg bg-surface px-4 py-2 text-sm font-semibold text-text-primary shadow-card focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to main content
      </a>
      <RouteMeta />
      <Navbar />
      <main id="main" tabIndex={-1} className="w-full flex-1 pb-16 outline-none">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
          <ScrollToTop focusedPathRef={focusedPathRef} />
        </Suspense>
      </main>
      <Footer />
      <FloatingScrollControls />
    </div>
  );
}
