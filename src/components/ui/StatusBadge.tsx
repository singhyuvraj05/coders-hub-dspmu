import { cn } from '@/utils/cn';

export type StatusTone = 'upcoming' | 'ongoing' | 'pending' | 'completed';

const toneMap: Record<StatusTone, { text: string; dot: string; border: string }> = {
  upcoming: {
    text: 'text-lime-highlight',
    dot: 'bg-lime-highlight',
    border: 'border-lime-highlight',
  },
  ongoing: {
    text: 'text-primary',
    dot: 'bg-primary',
    border: 'border-primary',
  },
  pending: {
    text: 'text-cyan-rim',
    dot: 'bg-cyan-rim',
    border: 'border-cyan-rim/50',
  },
  completed: {
    text: 'text-on-surface-variant',
    dot: 'bg-on-surface-variant',
    border: 'border-outline',
  },
};

interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
  bordered?: boolean;
  className?: string;
}

export function StatusBadge({
  label,
  tone = 'ongoing',
  bordered = false,
  className,
}: StatusBadgeProps) {
  const styles = toneMap[tone];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-gutter-xs font-mono text-mono-xs uppercase',
        styles.text,
        bordered && `px-2.5 py-1 bg-surface-container border rounded-sm ${styles.border}`,
        className
      )}
    >
      <span aria-hidden="true" className={cn('w-1.5 h-1.5 rounded-full', styles.dot)} />
      {label}
    </span>
  );
}
