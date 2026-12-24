import {
  openRouteAliases,
  terminalCommandRegistry,
  type TerminalCommandCategory,
  type TerminalCommandName,
} from '../data/terminalCommands.ts';
import type { RoutePath } from '../types/content.ts';

export type TerminalEntryKind =
  | 'help'
  | 'identity'
  | 'info'
  | 'nav'
  | 'error';

export interface TerminalEntry {
  id: number;
  command: string;
  kind: TerminalEntryKind;
  lines: string[];
  isError?: boolean;
  link?: {
    label: string;
    to: RoutePath;
  };
}

export interface ParsedHelpRow {
  command: string;
  description: string;
}

export type TerminalExecutionResult =
  | { type: 'noop' }
  | {
      type: 'clear';
      normalized: 'clear';
      statusMessage: string;
    }
  | {
      type: 'output';
      normalized: string;
      entry: Omit<TerminalEntry, 'id'>;
      statusMessage: string;
      navigateTo?: RoutePath;
    };

export const MAX_OUTPUT_ENTRIES = 30;
export const MAX_HISTORY_ENTRIES = 25;

export function normalizeTerminalInput(rawInput: string): string {
  return rawInput.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function mapCategoryToEntryKind(
  category: TerminalCommandCategory | undefined
): TerminalEntryKind {
  if (category === 'help') return 'help';
  if (category === 'identity') return 'identity';
  return 'info';
}

export function appendTerminalEntry(
  entries: TerminalEntry[],
  entry: Omit<TerminalEntry, 'id'>,
  id: number
): TerminalEntry[] {
  const next = [...entries, { ...entry, id }];
  return next.length > MAX_OUTPUT_ENTRIES
    ? next.slice(next.length - MAX_OUTPUT_ENTRIES)
    : next;
}

export function pushTerminalHistory(
  history: string[],
  normalizedCmd: string
): string[] {
  if (!normalizedCmd) return history;
  const deduped =
    history[history.length - 1] === normalizedCmd
      ? history
      : [...history, normalizedCmd];
  return deduped.length > MAX_HISTORY_ENTRIES
    ? deduped.slice(deduped.length - MAX_HISTORY_ENTRIES)
    : deduped;
}

export interface HistoryNavState {
  historyIndex: number;
  draftBeforeHistory: string;
  inputValue: string;
}

export function navigateTerminalHistory(
  direction: 'up' | 'down',
  history: string[],
  state: HistoryNavState
): HistoryNavState | null {
  if (direction === 'up') {
    if (history.length === 0) return null;
    if (state.historyIndex === -1) {
      const lastIdx = history.length - 1;
      return {
        historyIndex: lastIdx,
        draftBeforeHistory: state.inputValue,
        inputValue: history[lastIdx] ?? '',
      };
    }
    if (state.historyIndex > 0) {
      const nextIdx = state.historyIndex - 1;
      return {
        historyIndex: nextIdx,
        draftBeforeHistory: state.draftBeforeHistory,
        inputValue: history[nextIdx] ?? '',
      };
    }
    return null;
  }

  if (state.historyIndex === -1) return null;
  if (state.historyIndex < history.length - 1) {
    const nextIdx = state.historyIndex + 1;
    return {
      historyIndex: nextIdx,
      draftBeforeHistory: state.draftBeforeHistory,
      inputValue: history[nextIdx] ?? '',
    };
  }
  return {
    historyIndex: -1,
    draftBeforeHistory: state.draftBeforeHistory,
    inputValue: state.draftBeforeHistory,
  };
}

export function parseHelpLine(line: string): ParsedHelpRow {
  const dashIdx = line.indexOf('—');
  if (dashIdx === -1) {
    return { command: line.trim(), description: '' };
  }
  return {
    command: line.slice(0, dashIdx).trim(),
    description: line.slice(dashIdx + 1).trim(),
  };
}

/**
 * Pure allowlisted command interpreter. Never evaluates JS, executes OS commands,
 * or accepts arbitrary URLs/HTML from user input.
 */
export function evaluateTerminalCommand(rawInput: string): TerminalExecutionResult {
  const normalized = normalizeTerminalInput(rawInput);
  if (!normalized) {
    return { type: 'noop' };
  }

  if (normalized === 'clear') {
    return {
      type: 'clear',
      normalized: 'clear',
      statusMessage: 'Terminal output cleared.',
    };
  }

  if (normalized === 'open') {
    return {
      type: 'output',
      normalized,
      entry: {
        command: normalized,
        kind: 'error',
        isError: true,
        lines: [
          "Missing destination route. Example: 'open events' or 'open join'.",
          'Approved routes: home, about, events, projects, team, achievements, gallery, join.',
        ],
      },
      statusMessage: 'Missing destination route for open command.',
    };
  }

  if (normalized.startsWith('open ')) {
    const targetKey = normalized.slice(5).trim();
    const targetRoute = Object.prototype.hasOwnProperty.call(
      openRouteAliases,
      targetKey
    )
      ? openRouteAliases[targetKey]
      : undefined;

    if (targetRoute) {
      return {
        type: 'output',
        normalized,
        entry: {
          command: normalized,
          kind: 'nav',
          lines: [`Destination resolved: ${targetRoute} — transferring route signal.`],
          link: { label: `Open ${targetRoute}`, to: targetRoute },
        },
        statusMessage: `Navigating to ${targetRoute}`,
        navigateTo: targetRoute,
      };
    }

    return {
      type: 'output',
      normalized,
      entry: {
        command: normalized,
        kind: 'error',
        isError: true,
        lines: [
          `Unknown route '${targetKey}'. Approved routes: home, about, events, projects, team, achievements, gallery, join.`,
        ],
      },
      statusMessage: `Unknown route ${targetKey}`,
    };
  }

  if (
    Object.prototype.hasOwnProperty.call(terminalCommandRegistry, normalized)
  ) {
    const spec =
      terminalCommandRegistry[
        normalized as Exclude<TerminalCommandName, 'clear'>
      ];
    return {
      type: 'output',
      normalized,
      entry: {
        command: normalized,
        kind: mapCategoryToEntryKind(spec.category),
        lines: spec.lines,
        link: spec.link,
      },
      statusMessage: `Executed ${normalized}`,
    };
  }

  return {
    type: 'output',
    normalized,
    entry: {
      command: normalized,
      kind: 'error',
      isError: true,
      lines: [
        `Command not found: '${normalized}'. Type 'help' for available commands.`,
      ],
    },
    statusMessage: `Command not found: ${normalized}`,
  };
}
