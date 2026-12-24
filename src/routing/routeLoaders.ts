import type { ComponentType } from 'react';

type PageModule = { default: ComponentType };
type RouteLoader = () => Promise<PageModule>;

/**
 * Shared lazy route factories used both by `React.lazy(...)` in `App.tsx` and
 * by lightweight link hover/focus prefetching. All 3D canvases remain separately
 * lazy-loaded inside their stages so `three-vendor` is never preloaded here.
 */
export const innerRouteLoaders: Record<string, RouteLoader> = {
  '/about': () => import('@/pages/AboutPage'),
  '/events': () => import('@/pages/EventsPage'),
  '/projects': () => import('@/pages/ProjectsPage'),
  '/team': () => import('@/pages/TeamPage'),
  '/achievements': () => import('@/pages/AchievementsPage'),
  '/gallery': () => import('@/pages/GalleryPage'),
  '/join': () => import('@/pages/JoinPage'),
};

export const notFoundLoader: RouteLoader = () => import('@/pages/NotFoundPage');

const prefetchedPaths = new Set<string>();

function isSaveDataEnabled(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } })
    .connection;
  return Boolean(conn?.saveData);
}

/**
 * Idempotently warms an inner route's JS chunk when a visitor intends to click
 * (hover/focus). Silent no-op for `/` (already eager), unknown routes,
 * repeated calls, or browsers with Save-Data enabled.
 */
export function prefetchRoute(to: string): void {
  const path = to.split('#')[0]?.split('?')[0] ?? to;
  if (prefetchedPaths.has(path)) return;
  if (isSaveDataEnabled()) return;
  const loader = innerRouteLoaders[path];
  if (!loader) return;
  prefetchedPaths.add(path);
  loader().catch(() => {
    // Allow retry if a transient network error occurred during hover prefetch.
    prefetchedPaths.delete(path);
  });
}
