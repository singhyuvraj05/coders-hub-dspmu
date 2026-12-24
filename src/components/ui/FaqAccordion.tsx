import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '@/types/content';
import { cn } from '@/utils/cn';
import { toggleAccordionId } from '@/utils/filters';

interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="flex flex-col border-t border-outline">
      {items.map((item, idx) => {
        const isExpanded = openId === item.id;
        const panelId = `faq-panel-${item.id}`;
        const triggerId = `faq-trigger-${item.id}`;
        const numberLabel = String(idx + 1).padStart(2, '0');

        return (
          <div
            key={item.id}
            className={cn(
              'border-b border-outline px-gutter-md sm:px-gutter-lg transition-colors duration-state-change',
              isExpanded
                ? 'bg-surface border-l-2 border-l-primary'
                : 'border-l-2 border-l-transparent'
            )}
          >
            <button
              id={triggerId}
              type="button"
              aria-expanded={isExpanded}
              aria-controls={panelId}
              onClick={() => setOpenId((prev) => toggleAccordionId(prev, item.id))}
              className="w-[calc(100%+1rem)] -mx-2 px-2 py-gutter-lg flex items-center justify-between gap-gutter-md text-left e7-press focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
            >
              <div className="flex items-start sm:items-center gap-gutter-md min-w-0">
                <span
                  className={cn(
                    'font-mono text-mono-xs shrink-0 mt-1 sm:mt-0 transition-colors duration-[180ms]',
                    isExpanded ? 'text-primary' : 'text-on-surface-variant'
                  )}
                >
                  {numberLabel}
                </span>
                <span className="font-display text-title-md text-on-surface text-pretty">
                  {item.question}
                </span>
              </div>
              <ChevronDown
                className={cn(
                  'w-5 h-5 shrink-0 transition-[transform,color] duration-[210ms] ease-surface-enter motion-reduce:transition-none',
                  isExpanded
                    ? 'rotate-180 text-primary'
                    : 'text-on-surface-variant'
                )}
                aria-hidden="true"
              />
            </button>

            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              aria-hidden={!isExpanded}
              inert={!isExpanded ? true : undefined}
              data-open={isExpanded ? 'true' : 'false'}
              className="e7-accordion-grid"
            >
              <div className="e7-accordion-inner overflow-hidden">
                <p className="pb-gutter-lg pl-7 sm:pl-9 pr-gutter-md sm:pr-gutter-xl font-body text-body-md text-on-surface-variant text-pretty">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
