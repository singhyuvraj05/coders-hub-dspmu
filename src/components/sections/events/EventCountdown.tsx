import { useCountdown } from '@/hooks/useCountdown';

interface EventCountdownProps {
  dateISO: string | null | undefined;
}

export function EventCountdown({ dateISO }: EventCountdownProps) {
  const countdown = useCountdown(dateISO);

  const cells = [
    { label: 'DAYS', value: countdown.days ?? '--' },
    { label: 'HRS', value: countdown.hours ?? '--' },
    { label: 'MIN', value: countdown.minutes ?? '--' },
    { label: 'SEC', value: countdown.seconds ?? '--' },
  ];

  const statusText =
    countdown.status === 'active'
      ? 'COUNTDOWN TO LAUNCH'
      : countdown.status === 'expired'
        ? 'SCHEDULED WINDOW PASSED'
        : countdown.status === 'invalid'
          ? 'SCHEDULE FORMAT INVALID'
          : 'COUNTDOWN // ANNOUNCEMENT PENDING';

  return (
    <div className="flex flex-col gap-gutter-xs" aria-live="off">
      <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
        {statusText}
      </span>
      <div className="grid grid-cols-4 gap-gutter-sm">
        {cells.map((cell) => (
          <div
            key={cell.label}
            className="p-gutter-sm bg-surface border border-outline rounded-sm text-center"
          >
            <span className="block font-display text-title-md text-primary tabular-nums">
              {cell.value}
            </span>
            <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
              {cell.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
