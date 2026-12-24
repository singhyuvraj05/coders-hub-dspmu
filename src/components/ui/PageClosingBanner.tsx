import { ArrowUpRight } from 'lucide-react';
import { LinkButton } from '@/components/ui/Button';
import { useScrollReveal } from '@/motion/useScrollReveal';
import type { RoutePath } from '@/types/content';
import { cn } from '@/utils/cn';

interface PageClosingBannerProps {
  eyebrow: string;
  title: string;
  description?: string;
  secondaryCta: {
    label: string;
    to: RoutePath;
  };
  primaryCta: {
    label: string;
    to: RoutePath;
  };
  /** Opt-in Phase E3.4A banner reveal. */
  choreographed?: boolean;
  bannerId?: string;
}

export function PageClosingBanner({
  eyebrow,
  title,
  description,
  secondaryCta,
  primaryCta,
  choreographed = false,
  bannerId,
}: PageClosingBannerProps) {
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLDivElement>({
      sectionId: bannerId ?? `closing-banner-${eyebrow}`,
      triggerLineRatio: 0.85,
      allowBottomReveal: true,
    });

  const isChoreographed = choreographed && Boolean(bannerId);

  return (
    <div
      ref={isChoreographed ? ref : undefined}
      data-reveal={isChoreographed ? phase : undefined}
      data-reveal-group={isChoreographed ? bannerId : undefined}
      onFocusCapture={isChoreographed ? onFocusCapture : undefined}
      className={cn(
        'mt-gutter-lg p-gutter-lg lg:p-gutter-xl bg-surface-container-low border border-outline-strong rounded-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg lg:gap-gutter-xl',
        isChoreographed && 'e3-banner'
      )}
    >
      <div className="flex flex-col gap-gutter-xs">
        <span
          className={cn(
            'font-mono text-mono-xs text-primary uppercase',
            isChoreographed && 'e3-banner-eyebrow'
          )}
        >
          {eyebrow}
        </span>
        <h3
          className={cn(
            'type-headline-fluid text-on-surface text-balance',
            isChoreographed && 'e3-banner-title'
          )}
        >
          {title}
        </h3>
        {description ? (
          <p
            className={cn(
              'font-body text-body-md text-on-surface-variant max-w-prose text-pretty',
              isChoreographed && 'e3-banner-desc'
            )}
          >
            {description}
          </p>
        ) : null}
      </div>

      <div
        onAnimationEnd={
          isChoreographed && phase === 'revealing'
            ? () => onRevealComplete()
            : undefined
        }
        className={cn(
          'flex flex-wrap items-center gap-gutter-md shrink-0',
          isChoreographed && 'e3-banner-actions'
        )}
      >
        <LinkButton
          to={secondaryCta.to}
          variant="secondary"
          size="lg"
          className="px-6 py-3.5 bg-surface-container"
        >
          <span>{secondaryCta.label}</span>
        </LinkButton>
        <LinkButton to={primaryCta.to} variant="primary" size="lg">
          <span>{primaryCta.label}</span>
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </LinkButton>
      </div>
    </div>
  );
}
