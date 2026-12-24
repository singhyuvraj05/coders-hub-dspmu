import { useEffect, type RefObject } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { primaryNavItems } from '@/data/navigation';
import { prefetchRoute } from '@/routing/routeLoaders';

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  toggleButtonRef: RefObject<HTMLButtonElement | null>;
}

export function MobileNavDrawer({
  isOpen,
  onClose,
  toggleButtonRef,
}: MobileNavDrawerProps) {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        toggleButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, toggleButtonRef]);

  if (!isOpen) return null;

  return (
    <nav
      id="mobile-nav-drawer"
      aria-label="Mobile Navigation"
      className="e7-drawer-panel lg:hidden relative z-30 w-full bg-surface-container-low border-b border-outline px-page-margin-mobile sm:px-8 py-gutter-md"
    >
      <ul className="flex flex-col gap-gutter-xs">
        {primaryNavItems.map((item) => {
          const isActive = pathname === item.to;
          return (
            <li key={item.to}>
              {isActive ? (
                <Link
                  to={item.to}
                  aria-current="page"
                  onClick={onClose}
                  className="e7-press flex items-center justify-between min-h-[44px] py-2.5 px-3 bg-surface-container border-l-2 border-primary font-label text-label-lg text-on-surface rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-mono-xs text-primary uppercase">
                    ACTIVE
                  </span>
                </Link>
              ) : (
                <Link
                  to={item.to}
                  onClick={onClose}
                  onPointerEnter={() => prefetchRoute(item.to)}
                  onFocus={() => prefetchRoute(item.to)}
                  className="e7-press flex items-center min-h-[44px] py-2.5 px-3 font-label text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container/50 rounded-sm transition-[background-color,color,transform] duration-[180ms] ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
