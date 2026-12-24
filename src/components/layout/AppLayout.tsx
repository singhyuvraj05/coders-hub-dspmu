import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { ScrollManager } from '@/components/layout/ScrollManager';

/**
 * Quiet architectural fallback matching the obsidian-pine blueprint grid and
 * full viewport height so the Footer never jumps up during a cold lazy chunk
 * load (no stark centered loading text slab or fake progress percentage).
 */
function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="relative flex-1 min-h-[calc(100vh-5rem)] w-full bg-surface overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 technical-blueprint-grid opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden"
      >
        <div className="e4-fallback-rail w-full h-full" />
      </div>
      <span className="sr-only">Loading view</span>
    </div>
  );
}

export function AppLayout() {
  return (
    <div className="min-h-screen w-full bg-surface text-on-surface flex flex-col">
      <ScrollManager />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-primary focus:text-on-primary focus:font-label focus:text-label-lg focus:rounded-sm focus:outline-none focus:ring-2 focus:ring-lime-highlight"
      >
        Skip to main content
      </a>

      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 flex flex-col focus:outline-none"
      >
        <Suspense fallback={<RouteLoadingFallback />}>
          <Outlet />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
