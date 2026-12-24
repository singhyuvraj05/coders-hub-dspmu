import { useMotionPreference } from '@/motion/motionContext';
import { cn } from '@/utils/cn';

export function MotionToggleButton() {
  const { mode, isReducedByOs, isPausedByUser, toggleMotionPaused } =
    useMotionPreference();

  const label =
    mode === 'reduced'
      ? 'Motion: Reduced'
      : mode === 'paused'
        ? 'Motion: Paused'
        : 'Motion: On';

  const ariaLabel = isReducedByOs
    ? 'Motion reduced by operating system preference'
    : isPausedByUser
      ? 'Resume site animations'
      : 'Pause site animations';

  return (
    <button
      type="button"
      onClick={toggleMotionPaused}
      aria-pressed={isReducedByOs ? undefined : isPausedByUser}
      aria-disabled={isReducedByOs ? true : undefined}
      aria-label={ariaLabel}
      title={
        isReducedByOs
          ? 'Reduced motion is active via your system preference.'
          : isPausedByUser
            ? 'Resume animations and interactive motion.'
            : 'Pause decorative and continuous animations.'
      }
      className={cn(
        'inline-flex items-center gap-gutter-sm px-2.5 py-1.5 sm:py-1 min-h-[40px] sm:min-h-[32px] border rounded-sm font-mono text-mono-xs uppercase transition-[border-color,color,transform] duration-[180ms] ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
        isReducedByOs
          ? 'bg-surface border-outline text-cyan-rim/90 cursor-default'
          : isPausedByUser
            ? 'e7-press bg-surface border-outline-strong text-on-surface-variant hover:border-primary hover:text-on-surface'
            : 'e7-press bg-surface border-outline text-on-surface-variant hover:border-primary hover:text-on-surface'
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'w-1.5 h-1.5 shrink-0',
          isReducedByOs
            ? 'bg-cyan-rim'
            : isPausedByUser
              ? 'bg-on-surface-variant'
              : 'bg-primary'
        )}
      />
      <span>{label}</span>
    </button>
  );
}
