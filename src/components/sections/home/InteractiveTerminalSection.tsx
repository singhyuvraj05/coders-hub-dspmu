import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { SectionHeader } from '@/components/ui/SectionHeader';
import {
  suggestedTerminalCommands,
  terminalCommandRegistry,
  type TerminalCommandName,
} from '@/data/terminalCommands';
import { useMotionPreference } from '@/motion/motionContext';
import { TERMINAL_SECTION_TIMING } from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';
import {
  appendTerminalEntry,
  evaluateTerminalCommand,
  navigateTerminalHistory,
  pushTerminalHistory,
  type TerminalEntry,
} from '@/utils/terminalEngine';
import { cn } from '@/utils/cn';
import { TerminalEntryRow } from './TerminalEntryRow';

const initialHelpSpec = terminalCommandRegistry.help;

const MOBILE_PLACEHOLDER = 'Type a command…';
const DESKTOP_PLACEHOLDER = "enter command (try 'whoami' or 'open events')...";

function getIsNarrowMobile(): boolean {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return false;
  }
  return window.matchMedia('(max-width: 639px)').matches;
}

export function InteractiveTerminalSection() {
  const navigate = useNavigate();
  const { canAnimate } = useMotionPreference();

  const { ref: sectionRef, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: 'interactive-terminal',
      triggerLineRatio: TERMINAL_SECTION_TIMING.triggerLineRatio,
    });

  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      id: 1,
      command: 'help',
      kind: 'help',
      lines: initialHelpSpec.lines,
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [history, setHistory] = useState<string[]>(['help']);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [draftBeforeHistory, setDraftBeforeHistory] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [lastExecutedCommand, setLastExecutedCommand] = useState<string>('help');
  const [lastAnimatedId, setLastAnimatedId] = useState<number | null>(null);
  const [ackPulse, setAckPulse] = useState<{ seq: number; kind: TerminalEntry['kind'] | 'clear' } | null>(null);
  const [interactedDuringReveal, setInteractedDuringReveal] = useState(false);
  const [bootRailDone, setBootRailDone] = useState(false);
  const [isNarrowMobile, setIsNarrowMobile] = useState<boolean>(getIsNarrowMobile);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }
    const mql = window.matchMedia('(max-width: 639px)');
    const onChange = () => setIsNarrowMobile(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const nextIdRef = useRef(2);
  const ackSeqRef = useRef(0);
  const outputRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const hasInteractedRef = useRef(false);

  const effectivePhase = interactedDuringReveal ? 'revealed' : phase;

  const cancelEntranceIfActive = useCallback(() => {
    if (phase === 'revealing' || phase === 'pending') {
      setInteractedDuringReveal(true);
      onRevealComplete();
    }
  }, [phase, onRevealComplete]);

  // Clear transient ack pulse cleanly whenever motion pauses/reduces or tab hides
  if (ackPulse && !canAnimate) {
    setAckPulse(null);
  }

  // Scroll only the internal terminal output buffer after user interaction
  useEffect(() => {
    if (!hasInteractedRef.current || !outputRef.current) return;
    outputRef.current.scrollTop = outputRef.current.scrollHeight;
  }, [entries]);

  const triggerAckPulse = (kind: TerminalEntry['kind'] | 'clear') => {
    if (!canAnimate) return;
    ackSeqRef.current += 1;
    setAckPulse({ seq: ackSeqRef.current, kind });
  };

  const executeCommand = (rawInput: string) => {
    const result = evaluateTerminalCommand(rawInput);
    if (result.type === 'noop') return;

    hasInteractedRef.current = true;
    cancelEntranceIfActive();
    setHistory((prev) => pushTerminalHistory(prev, result.normalized));
    setHistoryIndex(-1);
    setDraftBeforeHistory('');
    setLastExecutedCommand(result.normalized);

    if (result.type === 'clear') {
      setEntries([]);
      setLastAnimatedId(null);
      setStatusMessage(result.statusMessage);
      triggerAckPulse('clear');
      return;
    }

    const id = nextIdRef.current++;
    setEntries((prev) => appendTerminalEntry(prev, result.entry, id));
    setLastAnimatedId(canAnimate ? id : null);
    setStatusMessage(result.statusMessage);
    triggerAckPulse(result.entry.kind);

    if (result.navigateTo) {
      navigate(result.navigateTo);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    executeCommand(inputValue);
    setInputValue('');
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      const next = navigateTerminalHistory(
        event.key === 'ArrowUp' ? 'up' : 'down',
        history,
        { historyIndex, draftBeforeHistory, inputValue }
      );
      if (!next) return;
      event.preventDefault();
      cancelEntranceIfActive();
      setHistoryIndex(next.historyIndex);
      setDraftBeforeHistory(next.draftBeforeHistory);
      setInputValue(next.inputValue);
    }
  };

  const handleOutputClick = () => {
    // Allow drag-selecting and copying terminal output without stealing focus
    const selection =
      typeof window !== 'undefined' ? window.getSelection() : null;
    if (selection && selection.toString().length > 0) return;
    cancelEntranceIfActive();
    inputRef.current?.focus({ preventScroll: true });
  };

  const handleChipClick = (cmd: TerminalCommandName) => {
    executeCommand(cmd);
    inputRef.current?.focus({ preventScroll: true });
  };

  const timingVars = {
    '--term-rail-ms': `${TERMINAL_SECTION_TIMING.railTraceDurationMs}ms`,
    '--term-ind-delay': `${TERMINAL_SECTION_TIMING.indicatorStartMs}ms`,
    '--term-ind-ms': `${TERMINAL_SECTION_TIMING.indicatorDurationMs}ms`,
    '--term-body-delay': `${TERMINAL_SECTION_TIMING.bufferStartMs}ms`,
    '--term-body-ms': `${TERMINAL_SECTION_TIMING.bufferDurationMs}ms`,
    '--term-prompt-delay': `${TERMINAL_SECTION_TIMING.promptStartMs}ms`,
    '--term-prompt-ms': `${TERMINAL_SECTION_TIMING.promptDurationMs}ms`,
    '--term-ack-ms': `${TERMINAL_SECTION_TIMING.commandAckMs}ms`,
  } as CSSProperties;

  const showIdleCursor = !isInputFocused && inputValue.length === 0;

  return (
    <section
      ref={sectionRef}
      id="interactive-terminal"
      aria-labelledby="terminal-heading"
      data-reveal={effectivePhase}
      data-reveal-group="interactive-terminal"
      onFocusCapture={() => {
        cancelEntranceIfActive();
        onFocusCapture();
      }}
      style={timingVars}
      className="relative flex flex-col gap-gutter-xl"
    >
      <SectionHeader
        eyebrow="05 // INTERACTIVE CLI"
        title="Explore beyond the interface."
        headingId="terminal-heading"
        rightSlot={
          <p className="font-mono text-mono-xs text-on-surface-variant uppercase">
            TYPE OR SELECT A COMMAND BELOW
          </p>
        }
      />

      {/* Signature Simulated Developer Terminal */}
      <div className="e5-term-shell relative bg-surface border border-outline-strong rounded-sm overflow-hidden">
        {/* Corner Registration Brackets */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-primary z-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-rim z-20"
        />

        {/* One-Shot Activation Rail Signal (unmounts cleanly after sweep finishes) */}
        {effectivePhase === 'revealing' && !bootRailDone ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-0 h-px overflow-hidden z-30"
          >
            <div
              className="e5-term-boot-rail w-full h-full"
              onAnimationEnd={() => setBootRailDone(true)}
            />
          </div>
        ) : null}

        {/* Window Chrome */}
        <div className="px-gutter-md sm:px-gutter-lg py-gutter-md bg-surface-container-low border-b border-outline flex items-center justify-between gap-gutter-sm">
          <div className="e5-term-indicators flex items-center gap-gutter-sm shrink-0">
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 bg-primary rounded-none"
            />
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 bg-cyan-rim/70 rounded-none"
            />
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 bg-lime-highlight/60 rounded-none"
            />
          </div>

          <span className="e5-term-title font-mono text-mono-xs sm:text-mono-sm text-on-surface truncate">
            codershub@dspmu
          </span>

          <div className="e5-term-status flex items-center gap-2 shrink-0">
            <span
              key={ackPulse ? `dot-${ackPulse.seq}` : 'dot-idle'}
              aria-hidden="true"
              className={cn(
                'w-1.5 h-1.5 rounded-full',
                ackPulse?.kind === 'error'
                  ? 'bg-lime-highlight e5-term-ack-dot'
                  : ackPulse?.kind === 'nav'
                    ? 'bg-cyan-rim e5-term-ack-dot'
                    : ackPulse
                      ? 'bg-primary e5-term-ack-dot'
                      : 'bg-primary'
              )}
            />
            <span className="font-mono text-mono-xs text-primary uppercase whitespace-nowrap">
              <span className="hidden sm:inline">TTY // </span>CONNECTED
            </span>
          </div>
        </div>

        {/* Terminal Output Viewport */}
        <div
          ref={outputRef}
          id="terminal-output"
          role="region"
          aria-label="Terminal output"
          tabIndex={0}
          onClick={handleOutputClick}
          className="e5-term-body terminal-scrollbar p-gutter-md sm:p-gutter-xl font-mono text-mono-xs sm:text-mono-sm flex flex-col gap-gutter-md h-80 sm:h-96 overflow-y-auto bg-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
        >
          {entries.length === 0 ? (
            <p className="text-on-surface-variant leading-relaxed">
              Buffer cleared. Type &apos;help&apos; or select a command chip
              below.
              {history.length > 0 ? (
                <span className="text-on-surface-variant/75">
                  {' '}
                  ({history.length} command{history.length === 1 ? '' : 's'} in
                  history — press Up arrow to recall.)
                </span>
              ) : null}
            </p>
          ) : (
            entries.map((entry) => (
              <TerminalEntryRow
                key={entry.id}
                entry={entry}
                animateResponse={canAnimate && lastAnimatedId === entry.id}
              />
            ))
          )}
        </div>

        {/* Live Region for Screen Reader Command Status */}
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {statusMessage}
        </div>

        {/* Active Command Input Bar */}
        <form
          id="terminal-form"
          onSubmit={handleSubmit}
          onAnimationEnd={(e) => {
            if (
              effectivePhase === 'revealing' &&
              e.target === e.currentTarget &&
              e.animationName === 'e5-term-soft-in'
            ) {
              onRevealComplete();
            }
          }}
          className={cn(
            'e5-term-prompt relative px-gutter-md sm:px-gutter-xl py-gutter-md bg-surface-container-low border-t border-outline flex flex-wrap sm:flex-nowrap items-center gap-gutter-sm transition-colors duration-state-change has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-inset has-[input:focus-visible]:ring-primary',
            isInputFocused && 'border-t-primary/60'
          )}
        >
          {/* Transient Command Acknowledgement Hairline Pulse */}
          {ackPulse ? (
            <div
              key={ackPulse.seq}
              aria-hidden="true"
              className="pointer-events-none absolute -top-px inset-x-0 h-px overflow-hidden"
            >
              <div
                className={cn(
                  'w-full h-full',
                  ackPulse.kind === 'error'
                    ? 'e5-term-exec-rail e5-term-exec-rail--warn'
                    : ackPulse.kind === 'nav'
                      ? 'e5-term-exec-rail e5-term-exec-rail--cyan'
                      : 'e5-term-exec-rail'
                )}
                onAnimationEnd={() =>
                  setAckPulse((prev) =>
                    prev && prev.seq === ackPulse.seq ? null : prev
                  )
                }
              />
            </div>
          ) : null}

          <label
            htmlFor="terminal-input"
            className="font-mono text-mono-xs sm:text-mono-sm text-primary shrink-0 leading-5 select-none"
          >
            codershub@dspmu:~$
            <span className="sr-only"> Developer terminal command input</span>
          </label>
          <div className="relative flex-1 min-w-[160px] flex items-center gap-1.5">
            {showIdleCursor ? (
              <span
                aria-hidden="true"
                className="w-2 h-4 bg-primary terminal-cursor-blink shrink-0 pointer-events-none"
              />
            ) : null}
            <input
              ref={inputRef}
              id="terminal-input"
              type="text"
              value={inputValue}
              onFocus={() => {
                cancelEntranceIfActive();
                setIsInputFocused(true);
              }}
              onBlur={() => setIsInputFocused(false)}
              onChange={(e) => {
                cancelEntranceIfActive();
                setInputValue(e.target.value);
                if (historyIndex !== -1) setHistoryIndex(-1);
              }}
              onKeyDown={handleInputKeyDown}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder={
                isNarrowMobile ? MOBILE_PLACEHOLDER : DESKTOP_PLACEHOLDER
              }
              className="w-full bg-transparent border-none p-0 font-mono text-sm sm:text-mono-sm leading-5 text-on-surface caret-primary placeholder:text-on-surface-variant focus:ring-0 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-3.5 py-2 min-h-[44px] bg-surface-container border border-outline-strong hover:border-primary text-primary font-mono text-mono-xs uppercase rounded-sm e7-press transition-[border-color,color,transform] duration-[180ms] ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:hidden shrink-0"
          >
            Run
          </button>
        </form>

        {/* Clickable Suggested Commands Bar */}
        <div className="px-gutter-md sm:px-gutter-xl py-gutter-md bg-surface-container border-t border-outline flex flex-wrap items-center gap-gutter-sm">
          <span className="font-mono text-mono-xs text-on-surface-variant uppercase mr-gutter-xs">
            SUGGESTED:
          </span>
          {suggestedTerminalCommands.map((cmd) => {
            const isRecent = lastExecutedCommand === cmd;
            return (
              <button
                key={cmd}
                type="button"
                data-recent={isRecent ? 'true' : undefined}
                onClick={() => handleChipClick(cmd)}
                className={cn(
                  'px-3 py-1.5 min-h-[40px] sm:min-h-[36px] bg-surface border font-mono text-mono-xs rounded-sm e7-press transition-[border-color,color,transform] duration-[180ms] ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                  isRecent && cmd !== 'clear'
                    ? 'border-primary/80 text-primary'
                    : cmd === 'clear'
                      ? 'border-outline text-on-surface-variant hover:border-cyan-rim hover:text-cyan-rim'
                      : cmd === 'help'
                        ? 'border-outline text-primary hover:border-primary'
                        : 'border-outline text-on-surface hover:border-primary hover:text-primary'
                )}
              >
                {cmd}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
