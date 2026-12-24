import { cn } from '@/utils/cn';

export interface FilterOption<T extends string> {
  id: T;
  label: string;
}

interface FilterBarProps<T extends string> {
  label: string;
  options: FilterOption<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  variant?: 'primary' | 'compact';
  className?: string;
}

export function FilterBar<T extends string>({
  label,
  options,
  activeId,
  onSelect,
  variant = 'primary',
  className,
}: FilterBarProps<T>) {
  if (variant === 'compact') {
    return (
      <div
        role="group"
        aria-label={label}
        className={cn(
          'inline-flex flex-wrap items-center gap-gutter-xs bg-surface-container-low border border-outline p-1 rounded-sm',
          className
        )}
      >
        {options.map((opt) => {
          const isActive = opt.id === activeId;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelect(opt.id)}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] md:min-h-[36px] font-mono text-mono-xs uppercase rounded-sm e7-press transition-[background-color,border-color,color,transform] duration-[180ms] ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                isActive
                  ? 'bg-surface-container text-on-surface border border-outline-strong'
                  : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface border border-transparent'
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'w-1.5 h-1.5 shrink-0 rounded-none transition-opacity duration-[120ms]',
                  isActive ? 'bg-primary opacity-100' : 'bg-transparent opacity-0'
                )}
              />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={label}
      className={cn('flex flex-wrap items-center gap-gutter-xs', className)}
    >
      {options.map((opt) => {
        const isActive = opt.id === activeId;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelect(opt.id)}
            className={cn(
              'inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] md:min-h-[40px] font-label text-label-md rounded-sm e7-press transition-[background-color,border-color,color,transform] duration-[180ms] ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
              isActive
                ? 'bg-primary text-on-primary border border-primary'
                : 'bg-surface-container-low border border-outline text-on-surface-variant hover:text-on-surface hover:border-outline-strong'
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'w-1.5 h-1.5 shrink-0 rounded-none transition-opacity duration-[120ms]',
                isActive ? 'bg-on-primary opacity-100' : 'bg-transparent opacity-0'
              )}
            />
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
