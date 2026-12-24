import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigationType } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, Menu, X } from 'lucide-react';
import { RouteSignalOverlay } from '@/components/layout/RouteSignalOverlay';
import { BrandShieldLogo } from '@/components/ui/BrandShieldLogo';
import { MobileNavDrawer } from '@/components/layout/MobileNavDrawer';
import { primaryNavItems } from '@/data/navigation';
import { siteConfig } from '@/data/siteConfig';
import { useMotionPreference } from '@/motion/motionContext';
import {
  getRouteDirection,
  shouldTriggerRouteTransition,
  type TransitionDirection,
} from '@/routing/routeDirection';
import { prefetchRoute } from '@/routing/routeLoaders';
import { cn } from '@/utils/cn';

interface ActiveSignal {
  id: number;
  direction: TransitionDirection;
}

export function Navbar() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const { canAnimate } = useMotionPreference();

  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const [trackedPath, setTrackedPath] = useState(pathname);
  const [signal, setSignal] = useState<ActiveSignal | null>(null);
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);

  // Trigger Architectural Signal Transfer purely on genuine pathname changes.
  // Latest navigation immediately supersedes any in-flight signal (no exit queue).
  if (pathname !== trackedPath) {
    const direction = getRouteDirection(trackedPath, pathname);
    const shouldFire = shouldTriggerRouteTransition({
      isInitialMount: false,
      previousPathname: trackedPath,
      nextPathname: pathname,
      navigationType,
      canAnimate,
    });
    setTrackedPath(pathname);
    if (shouldFire) {
      setSignal((prev) => ({ id: (prev?.id ?? 0) + 1, direction }));
    } else {
      setSignal(null);
    }
  } else if (signal !== null && !canAnimate) {
    // Pausing motion or entering reduced/hidden state clears any active overlay immediately.
    setSignal(null);
  }

  const handleSignalComplete = useCallback((completedId: number) => {
    setSignal((prev) => (prev && prev.id === completedId ? null : prev));
  }, []);

  const isJoinRoute = pathname === '/join';
  const isDrawerOpen = openForPath === pathname;

  const closeDrawer = () => setOpenForPath(null);
  const toggleDrawer = () =>
    setOpenForPath((prev) => (prev === pathname ? null : pathname));

  // Automatically close the inline mobile disclosure when widening past the desktop breakpoint
  // so shrinking back to mobile never unexpectedly reopens a stale drawer.
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mql = window.matchMedia('(min-width: 1024px)');
    const handleBreakpoint = () => {
      if (mql.matches) setOpenForPath(null);
    };
    mql.addEventListener('change', handleBreakpoint);
    return () => mql.removeEventListener('change', handleBreakpoint);
  }, []);

  return (
    <>
      <header className="relative z-30 w-full border-b border-outline bg-surface">
        <div className="max-w-full px-page-margin-mobile sm:px-8 xl:px-page-margin h-16 lg:h-20 flex items-center justify-between gap-gutter-sm lg:gap-gutter-md">
          {/* Brand Lockup: Official Shield Logo + Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-gutter-sm lg:gap-gutter-md group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm shrink-0"
          >
            <BrandShieldLogo size="sm" className="lg:w-10 lg:h-10" />
            <div className="flex flex-col">
              <span className="font-display text-label-lg lg:text-title-md text-on-surface tracking-tight leading-none whitespace-nowrap">
                {siteConfig.shortName}
              </span>
              <span className="font-mono text-mono-xs text-on-surface-variant uppercase tracking-widest mt-0.5 lg:mt-1 whitespace-nowrap">
                <span className="sm:hidden">DSPMU</span>
                <span className="hidden sm:inline">{siteConfig.city}</span>
              </span>
            </div>
          </Link>

          {/* Desktop Primary Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-gutter-xl"
          >
            {primaryNavItems.map((item) => {
              const isActive = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  onPointerEnter={() => prefetchRoute(item.to)}
                  onFocus={() => prefetchRoute(item.to)}
                  className={cn(
                    'relative inline-grid place-items-center py-2 font-label whitespace-nowrap transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm',
                    isActive
                      ? 'text-label-lg text-on-surface'
                      : 'text-label-md text-on-surface-variant hover:text-on-surface'
                  )}
                >
                  {/* Reserves active text-label-lg intrinsic width so neighboring links never shift */}
                  <span
                    aria-hidden="true"
                    className="col-start-1 row-start-1 text-label-lg invisible pointer-events-none select-none"
                  >
                    {item.label}
                  </span>
                  <span className="col-start-1 row-start-1">{item.label}</span>
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      data-indicator-dir={signal?.direction}
                      className={cn(
                        'absolute inset-x-0 bottom-0 h-0.5 bg-primary',
                        signal && 'e4-nav-indicator'
                      )}
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Emerald Join Us CTA */}
          <div className="hidden lg:flex items-center shrink-0">
            <Link
              to="/join"
              aria-current={isJoinRoute ? 'page' : undefined}
              onPointerEnter={() => prefetchRoute('/join')}
              onFocus={() => prefetchRoute('/join')}
              className={cn(
                'group inline-flex items-center gap-gutter-sm px-5 xl:px-6 py-2.5 xl:py-3 bg-primary text-on-primary font-label text-label-lg rounded-sm e7-press transition-[background-color,transform] duration-[180ms] ease-state-change hover:bg-lime-highlight focus:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap',
                isJoinRoute && 'border-b-2 border-lime-highlight'
              )}
            >
              <span>Join Us</span>
              {isJoinRoute ? (
                <ArrowDown className="e7-arrow-d w-4 h-4" aria-hidden="true" />
              ) : (
                <ArrowUpRight className="e7-arrow-ur w-4 h-4" aria-hidden="true" />
              )}
            </Link>
          </div>

          {/* Mobile / Tablet Compact Join Us + Drawer Trigger */}
          <div className="flex lg:hidden items-center gap-gutter-sm shrink-0">
            <Link
              to="/join"
              aria-current={isJoinRoute ? 'page' : undefined}
              onPointerEnter={() => prefetchRoute('/join')}
              onFocus={() => prefetchRoute('/join')}
              className="group inline-flex items-center gap-gutter-xs px-3.5 py-2 min-h-[44px] bg-primary text-on-primary font-label text-label-md rounded-sm e7-press transition-[background-color,transform] duration-[180ms] ease-state-change hover:bg-lime-highlight focus:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap"
            >
              <span>Join Us</span>
              {isJoinRoute ? (
                <ArrowDown className="e7-arrow-d w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ArrowUpRight className="e7-arrow-ur w-3.5 h-3.5" aria-hidden="true" />
              )}
            </Link>

            <button
              ref={toggleButtonRef}
              id="mobile-menu-toggle"
              type="button"
              aria-label={
                isDrawerOpen ? 'Close navigation menu' : 'Open navigation menu'
              }
              aria-expanded={isDrawerOpen}
              aria-controls="mobile-nav-drawer"
              onClick={toggleDrawer}
              className="w-11 h-11 inline-flex items-center justify-center bg-surface-container-low border border-outline-strong text-on-surface rounded-sm e7-press transition-[border-color,color,transform] duration-[180ms] ease-state-change hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {isDrawerOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Transient Architectural Signal Transfer along existing Navbar lower seam */}
        {signal && canAnimate ? (
          <RouteSignalOverlay
            signalId={signal.id}
            direction={signal.direction}
            onComplete={handleSignalComplete}
          />
        ) : null}
      </header>

      <MobileNavDrawer
        isOpen={isDrawerOpen}
        onClose={closeDrawer}
        toggleButtonRef={toggleButtonRef}
      />
    </>
  );
}
