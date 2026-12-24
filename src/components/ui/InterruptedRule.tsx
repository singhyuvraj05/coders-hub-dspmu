import { cn } from '@/utils/cn';

interface InterruptedRuleProps {
  leadWidthClass?: string;
  className?: string;
  /** Enables subtle Phase E3.1 horizontal signal sweep when parent section reveals. */
  animateSignal?: boolean;
}

export function InterruptedRule({
  leadWidthClass = 'w-1/3',
  className,
  animateSignal = false,
}: InterruptedRuleProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('relative w-full h-px flex items-center', className)}
    >
      <div className={cn('relative h-px bg-outline-strong overflow-hidden', leadWidthClass)}>
        {animateSignal ? <div className="e3-rule-pulse w-full h-full" /> : null}
      </div>
      <div className="w-2 h-px bg-primary" />
      <div className="w-8 h-px bg-transparent" />
      <div className="flex-1 h-px bg-outline" />
      <div className="relative w-2 h-px bg-cyan-rim">
        {animateSignal ? (
          <div className="e3-rule-cyan-pulse absolute inset-0" />
        ) : null}
      </div>
    </div>
  );
}
