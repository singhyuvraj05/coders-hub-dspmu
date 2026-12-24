import type { ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { cn } from '@/utils/cn';

interface EmptyStatePanelProps {
  eyebrow: string;
  message: string;
  icon?: ReactNode;
  resetLabel?: string;
  onReset?: () => void;
  rightSlot?: ReactNode;
  className?: string;
}

export function EmptyStatePanel({
  eyebrow,
  message,
  icon,
  resetLabel = 'Reset Filters',
  onReset,
  rightSlot,
  className,
}: EmptyStatePanelProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'px-gutter-lg lg:px-gutter-xl py-gutter-lg bg-surface-container-low border border-outline rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-lg',
        className
      )}
    >
      <div className="flex items-start sm:items-center gap-gutter-md">
        {icon ? (
          <div className="text-on-surface-variant shrink-0 mt-0.5 sm:mt-0">
            {icon}
          </div>
        ) : null}
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
            {eyebrow}
          </span>
          <p className="font-body text-body-md text-on-surface text-pretty">
            {message}
          </p>
        </div>
      </div>

      {onReset ? (
        <button
          type="button"
          onClick={onReset}
          className="shrink-0 inline-flex items-center gap-gutter-xs px-4 py-2 min-h-[44px] sm:min-h-[40px] bg-surface-container border border-outline-strong text-primary hover:border-primary hover:text-lime-highlight font-mono text-mono-xs uppercase rounded-sm transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary w-fit"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{resetLabel}</span>
        </button>
      ) : (
        rightSlot ?? null
      )}
    </div>
  );
}
