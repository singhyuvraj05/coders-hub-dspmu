import { memo, type CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TERMINAL_SECTION_TIMING } from '@/motion/scrollReveal';
import { parseHelpLine, type TerminalEntry } from '@/utils/terminalEngine';
import { cn } from '@/utils/cn';

interface TerminalEntryRowProps {
  entry: TerminalEntry;
  animateResponse: boolean;
}

function renderStructuredLine(line: string, kind: TerminalEntry['kind']) {
  const tagMatch = /^(\[[^\]]+\])\s*(?:—\s*)?(.*)$/.exec(line);
  if (tagMatch) {
    const [, tag, body] = tagMatch;
    return (
      <>
        <span
          className={cn(
            'font-semibold',
            kind === 'identity' ? 'text-cyan-rim' : 'text-primary'
          )}
        >
          {tag}
        </span>
        {body ? <span className="text-on-surface-variant"> {body}</span> : null}
      </>
    );
  }

  const labelMatch = /^(Institution|Focus|Destination resolved):\s*(.*)$/.exec(
    line
  );
  if (labelMatch) {
    const [, key, value] = labelMatch;
    return (
      <>
        <span
          className={cn(
            kind === 'nav' ? 'text-cyan-rim' : 'text-on-surface'
          )}
        >
          {key}:
        </span>{' '}
        <span className="text-on-surface-variant">{value}</span>
      </>
    );
  }

  return line;
}

export const TerminalEntryRow = memo(function TerminalEntryRow({
  entry,
  animateResponse,
}: TerminalEntryRowProps) {
  const borderClass =
    entry.kind === 'error'
      ? 'border-lime-highlight/85 text-lime-highlight'
      : entry.kind === 'nav'
        ? 'border-cyan-rim/80 text-on-surface-variant'
        : entry.kind === 'identity'
          ? 'border-cyan-rim/55 text-on-surface-variant'
          : 'border-outline-strong text-on-surface-variant';

  const commandEchoClass =
    entry.kind === 'error'
      ? 'text-lime-highlight'
      : entry.kind === 'nav'
        ? 'text-cyan-rim'
        : 'text-on-surface';

  const responseStyle = animateResponse
    ? ({
        '--term-resp-ms': `${TERMINAL_SECTION_TIMING.responseEnterMs}ms`,
        '--term-stagger-ms': `${TERMINAL_SECTION_TIMING.responseLineStaggerMs}ms`,
      } as CSSProperties)
    : undefined;

  return (
    <div
      data-terminal-kind={entry.kind}
      style={responseStyle}
      className={cn(
        'flex flex-col gap-gutter-xs',
        animateResponse && 'e5-term-entry-enter'
      )}
    >
      <div className="flex items-start gap-gutter-sm">
        <span className="text-primary shrink-0 select-none">
          codershub@dspmu:~$
        </span>
        <span className={cn('break-all', commandEchoClass)}>
          {entry.command}
        </span>
      </div>

      <div
        className={cn(
          'pl-3 sm:pl-4 border-l flex flex-col gap-gutter-xs leading-relaxed',
          borderClass,
          animateResponse && 'e5-term-response-body'
        )}
      >
        {entry.kind === 'help' ? (
          <>
            <p className="text-on-surface">{entry.lines[0]}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-gutter-xl gap-y-1.5 pt-gutter-xs">
              {entry.lines.slice(1).map((line, idx) => {
                const { command, description } = parseHelpLine(line);
                return (
                  <div
                    key={line}
                    style={
                      animateResponse
                        ? ({
                            '--term-line-delay': `${Math.min(idx, 6) * TERMINAL_SECTION_TIMING.responseLineStaggerMs}ms`,
                          } as CSSProperties)
                        : undefined
                    }
                    className={cn(
                      'grid grid-cols-1 sm:grid-cols-[minmax(0,8.25rem)_1fr] sm:gap-x-3 items-baseline',
                      animateResponse && 'e5-term-line'
                    )}
                  >
                    <span className="text-primary font-medium whitespace-nowrap">
                      {command}
                    </span>
                    <span className="text-on-surface-variant text-pretty">
                      {description}
                    </span>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          entry.lines.map((line, i) => (
            <p
              key={`${entry.id}-${i}`}
              style={
                animateResponse
                  ? ({
                      '--term-line-delay': `${Math.min(i, 5) * TERMINAL_SECTION_TIMING.responseLineStaggerMs}ms`,
                    } as CSSProperties)
                  : undefined
              }
              className={cn(
                'text-pretty',
                animateResponse && 'e5-term-line',
                entry.kind === 'identity' && i === 0 && 'text-on-surface'
              )}
            >
              {renderStructuredLine(line, entry.kind)}
            </p>
          ))
        )}

        {entry.link ? (
          <div className="pt-gutter-xs">
            <Link
              to={entry.link.to}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-gutter-xs text-primary hover:text-lime-highlight underline-offset-4 hover:underline transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
            >
              <span>{entry.link.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
});
