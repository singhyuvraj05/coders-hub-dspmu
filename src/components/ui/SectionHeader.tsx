import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  headingId?: string;
  rightSlot?: ReactNode;
  rightLabel?: string;
  className?: string;
  /** Opt-in Phase E3 choreography classes scoped strictly to opted-in sections. */
  choreographed?: boolean;
  /** Optional single-pass directional emerald trace along the bottom divider rule. */
  signalTrace?: boolean;
  /** Optional animation-end callback attached to the headline line when choreographed. */
  onHeadlineAnimationEnd?: (event: React.AnimationEvent<HTMLSpanElement>) => void;
}

export function SectionHeader({
  eyebrow,
  title,
  headingId,
  rightSlot,
  rightLabel,
  className,
  choreographed = false,
  signalTrace = false,
  onHeadlineAnimationEnd,
}: SectionHeaderProps) {
  const trailingContent =
    rightSlot ??
    (rightLabel ? (
      <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
        {rightLabel}
      </span>
    ) : null);

  return (
    <div
      className={cn(
        'relative flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg pb-gutter-lg',
        !choreographed && 'border-b border-outline',
        className
      )}
    >
      <div className="flex flex-col gap-gutter-sm">
        <div
          className={cn(
            'flex items-center gap-gutter-sm',
            choreographed && 'e3-eyebrow'
          )}
        >
          <span aria-hidden="true" className="w-2 h-2 bg-primary shrink-0" />
          <p className="font-mono text-mono-xs sm:text-mono-sm text-primary uppercase">
            {eyebrow}
          </p>
        </div>
        {choreographed ? (
          <h2
            id={headingId}
            className="type-section-display text-on-surface tracking-tight text-balance overflow-hidden pb-1.5 -mb-1.5"
          >
            <span
              className="e3-line e3-line-1 block"
              onAnimationEnd={onHeadlineAnimationEnd}
            >
              {title}
            </span>
          </h2>
        ) : (
          <h2
            id={headingId}
            className="type-section-display text-on-surface tracking-tight text-balance"
          >
            {title}
          </h2>
        )}
      </div>
      {trailingContent ? (
        <div className={cn('shrink-0', choreographed && 'e3-disc-header-meta')}>
          {trailingContent}
        </div>
      ) : null}
      {choreographed ? (
        <>
          <div
            aria-hidden="true"
            className="e3-draw-rule pointer-events-none absolute bottom-0 inset-x-0 h-px bg-outline"
          />
          {signalTrace ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 inset-x-0 h-px overflow-hidden"
            >
              <div className="e3-header-rule-pulse w-full h-full" />
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
