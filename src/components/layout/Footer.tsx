import { Link, useLocation } from 'react-router-dom';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { BrandShieldLogo } from '@/components/ui/BrandShieldLogo';
import { MotionToggleButton } from '@/components/ui/MotionToggleButton';
import { footerColumns } from '@/data/navigation';
import { siteConfig } from '@/data/siteConfig';
import { useMotionPreference } from '@/motion/motionContext';
import { prefetchRoute } from '@/routing/routeLoaders';
import { cn } from '@/utils/cn';

export function Footer() {
  const { pathname } = useLocation();
  const { canAnimate } = useMotionPreference();

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: canAnimate ? 'smooth' : 'auto' });
  };

  return (
    <footer className="relative z-10 w-full bg-surface-container-low border-t border-outline-strong overflow-hidden">
      {/* Multi-Column Footer Content */}
      <div className="relative z-10 px-page-margin-mobile sm:px-8 xl:px-page-margin pt-12 lg:pt-16 pb-10 lg:pb-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-gutter-xl">
        {/* Brand Column */}
        <div className="sm:col-span-2 lg:col-span-5 flex flex-col gap-gutter-md lg:pr-gutter-xl">
          <Link
            to="/"
            className="inline-flex items-center gap-gutter-md group w-fit focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
          >
            <BrandShieldLogo size="lg" className="bg-surface" />
            <div className="flex flex-col">
              <span className="font-display text-title-md text-on-surface">
                {siteConfig.clubName}
              </span>
              <span className="font-mono text-mono-xs text-primary uppercase">
                {siteConfig.tagline}
              </span>
            </div>
          </Link>

          <p className="font-body text-body-md text-on-surface-variant max-w-sm text-pretty">
            {siteConfig.footerDescription}
          </p>

          <p className="font-mono text-mono-xs text-on-surface-variant pt-gutter-xs">
            {siteConfig.institution}
          </p>
        </div>

        {/* Explore & Community Columns */}
        {footerColumns.map((column) => (
          <div
            key={column.heading}
            className="lg:col-span-2 flex flex-col gap-gutter-md"
          >
            <h2 className="font-mono text-mono-xs text-primary uppercase">
              {column.heading}
            </h2>
            <ul className="flex flex-col gap-gutter-sm">
              {column.links.map((link) => {
                const isActive = pathname === link.to;
                return (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      onPointerEnter={() => prefetchRoute(link.to)}
                      onFocus={() => prefetchRoute(link.to)}
                      className={cn(
                        'font-body text-body-md transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm inline-block py-0.5',
                        link.highlight
                          ? 'text-primary hover:text-lime-highlight'
                          : isActive
                            ? 'text-on-surface hover:text-primary'
                            : 'text-on-surface-variant hover:text-on-surface'
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        {/* Connect Column (Only verified links are clickable; unverified channels show honest pending state) */}
        <div className="sm:col-span-2 lg:col-span-3 flex flex-col gap-gutter-md">
          <h2 className="font-mono text-mono-xs text-primary uppercase">
            CONNECT
          </h2>
          <ul className="flex flex-col gap-gutter-sm">
            <li>
              {siteConfig.instagramUrl ? (
                <a
                  href={siteConfig.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-gutter-xs font-body text-body-md text-on-surface-variant hover:text-on-surface transition-colors duration-[180ms] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                >
                  <span>Instagram</span>
                  <ArrowUpRight className="e7-arrow-ur w-3.5 h-3.5" aria-hidden="true" />
                </a>
              ) : (
                <div className="flex items-center justify-between gap-gutter-sm font-body text-body-md text-on-surface-variant">
                  <span>Instagram</span>
                  <span className="font-mono text-mono-xs text-on-surface-variant/80 uppercase">
                    Pending link
                  </span>
                </div>
              )}
            </li>

            <li>
              {siteConfig.linkedinUrl ? (
                <a
                  href={siteConfig.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-gutter-xs font-body text-body-md text-on-surface-variant hover:text-on-surface transition-colors duration-[180ms] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="e7-arrow-ur w-3.5 h-3.5" aria-hidden="true" />
                </a>
              ) : (
                <div className="flex items-center justify-between gap-gutter-sm font-body text-body-md text-on-surface-variant">
                  <span>LinkedIn</span>
                  <span className="font-mono text-mono-xs text-on-surface-variant/80 uppercase">
                    Pending link
                  </span>
                </div>
              )}
            </li>

            <li className="pt-gutter-xs">
              <span className="font-mono text-mono-xs text-on-surface-variant block uppercase">
                OFFICIAL EMAIL
              </span>
              {siteConfig.officialEmail ? (
                <a
                  href={`mailto:${siteConfig.officialEmail}`}
                  className="font-mono text-mono-sm text-on-surface hover:text-primary transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                >
                  {siteConfig.officialEmail}
                </a>
              ) : (
                <span className="font-mono text-mono-xs text-on-surface-variant/80">
                  Official address pending verification
                </span>
              )}
            </li>
          </ul>
        </div>
      </div>

      {/* Subtle Oversized Typographic Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none px-page-margin-mobile sm:px-8 xl:px-page-margin pt-gutter-sm pb-gutter-xs flex justify-center overflow-hidden opacity-15"
      >
        <span className="font-display font-bold text-[clamp(26px,6.5vw,96px)] leading-none tracking-[-0.03em] text-outline-strong uppercase whitespace-nowrap">
          CODER&apos;S HUB DSPMU
        </span>
      </div>

      {/* Bottom Legal Strip */}
      <div className="relative z-10 px-page-margin-mobile sm:px-8 xl:px-page-margin py-gutter-lg border-t border-outline flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
        <p className="font-mono text-mono-xs text-on-surface-variant">
          &copy; {siteConfig.copyrightYear} {siteConfig.clubName}. All rights reserved.
        </p>

        <p className="font-mono text-mono-xs text-on-surface-variant">
          Built by the Coder&apos;s Hub Technical Team.
        </p>

        <div className="flex flex-wrap items-center gap-gutter-md">
          <MotionToggleButton />

          <button
            type="button"
            onClick={handleBackToTop}
            className="group inline-flex items-center gap-gutter-xs font-mono text-mono-xs text-on-surface hover:text-primary uppercase e7-press transition-[color,transform] duration-[180ms] ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm min-h-[40px] sm:min-h-[32px] py-2 sm:py-1"
          >
            <span>Back to Top</span>
            <ArrowUp className="e7-arrow-u w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
