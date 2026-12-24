import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { TERMINAL_SECTION_TIMING } from '../src/motion/scrollReveal.ts';
import {
  appendTerminalEntry,
  evaluateTerminalCommand,
  MAX_HISTORY_ENTRIES,
  MAX_OUTPUT_ENTRIES,
  navigateTerminalHistory,
  normalizeTerminalInput,
  parseHelpLine,
  pushTerminalHistory,
  type TerminalEntry,
} from '../src/utils/terminalEngine.ts';

test('E5 terminal normalization and allowlisted command dispatch handle all cases safely', () => {
  assert.equal(normalizeTerminalInput('   OPEN   Events  '), 'open events');
  assert.equal(normalizeTerminalInput('   \t  \n  '), '');

  assert.deepEqual(evaluateTerminalCommand(''), { type: 'noop' });
  assert.deepEqual(evaluateTerminalCommand('   \t '), { type: 'noop' });

  const helpRes = evaluateTerminalCommand('  HELP ');
  assert.equal(helpRes.type, 'output');
  assert.equal(helpRes.entry.kind, 'help');
  assert.ok(helpRes.entry.lines.length >= 11);

  const whoamiRes = evaluateTerminalCommand('WhoAmI');
  assert.equal(whoamiRes.type, 'output');
  assert.equal(whoamiRes.entry.kind, 'identity');
  assert.equal(whoamiRes.entry.link?.to, '/about');

  for (const infoCmd of ['events', 'projects', 'team', 'achievements', 'gallery', 'join']) {
    const res = evaluateTerminalCommand(infoCmd);
    assert.equal(res.type, 'output');
    assert.equal(res.entry.kind, 'info');
    assert.equal(res.entry.link?.to, `/${infoCmd}`);
  }

  const navRes = evaluateTerminalCommand('  OPEN   events ');
  assert.equal(navRes.type, 'output');
  assert.equal(navRes.entry.kind, 'nav');
  assert.equal(navRes.navigateTo, '/events');

  const navHome = evaluateTerminalCommand('open /');
  assert.equal(navHome.type, 'output');
  assert.equal(navHome.navigateTo, '/');

  const missingRoute = evaluateTerminalCommand('open');
  assert.equal(missingRoute.type, 'output');
  assert.equal(missingRoute.entry.kind, 'error');
  assert.equal(missingRoute.entry.isError, true);

  const unknownRoute = evaluateTerminalCommand('open https://evil.example');
  assert.equal(unknownRoute.type, 'output');
  assert.equal(unknownRoute.entry.kind, 'error');
  assert.equal(unknownRoute.entry.isError, true);
  assert.equal(unknownRoute.navigateTo, undefined);

  const unsupported = evaluateTerminalCommand('<script>alert(1)</script>');
  assert.equal(unsupported.type, 'output');
  assert.equal(unsupported.entry.kind, 'error');
  assert.equal(unsupported.entry.isError, true);
  assert.ok(unsupported.entry.lines[0]?.includes("Type 'help'"));

  const clearRes = evaluateTerminalCommand('CLEAR');
  assert.equal(clearRes.type, 'clear');
});

test('E5 history push, dedupe, bounds, Up/Down draft recall, and help parser work cleanly', () => {
  let hist = pushTerminalHistory(['help'], 'help');
  assert.deepEqual(hist, ['help']); // consecutive duplicate suppressed

  hist = pushTerminalHistory(hist, 'whoami');
  hist = pushTerminalHistory(hist, 'about');
  assert.deepEqual(hist, ['help', 'whoami', 'about']);

  // Up arrow saves current draft and walks backward
  const up1 = navigateTerminalHistory('up', hist, {
    historyIndex: -1,
    draftBeforeHistory: 'open g',
    inputValue: 'open g',
  });
  assert.deepEqual(up1, {
    historyIndex: 2,
    draftBeforeHistory: 'open g',
    inputValue: 'about',
  });

  const up2 = navigateTerminalHistory('up', hist, up1!);
  assert.equal(up2?.inputValue, 'whoami');

  // Down arrow returns to saved draft
  const down1 = navigateTerminalHistory('down', hist, up2!);
  assert.equal(down1?.inputValue, 'about');
  const down2 = navigateTerminalHistory('down', hist, down1!);
  assert.deepEqual(down2, {
    historyIndex: -1,
    draftBeforeHistory: 'open g',
    inputValue: 'open g',
  });

  // Bounds caps
  let cappedHist: string[] = [];
  for (let i = 0; i < MAX_HISTORY_ENTRIES + 10; i++) {
    cappedHist = pushTerminalHistory(cappedHist, `cmd-${i}`);
  }
  assert.equal(cappedHist.length, MAX_HISTORY_ENTRIES);

  let entries: TerminalEntry[] = [];
  for (let i = 0; i < MAX_OUTPUT_ENTRIES + 8; i++) {
    entries = appendTerminalEntry(
      entries,
      { command: `c${i}`, kind: 'info', lines: ['ok'] },
      i + 1
    );
  }
  assert.equal(entries.length, MAX_OUTPUT_ENTRIES);
  assert.equal(entries[0]?.id, 9);

  assert.deepEqual(parseHelpLine('help         — list available shell commands'), {
    command: 'help',
    description: 'list available shell commands',
  });
});

test('E5 timing envelopes, cursor discipline, immediate cancel, and CSS safety nets hold', () => {
  assert.ok(TERMINAL_SECTION_TIMING.railTraceDurationMs <= 200);
  assert.ok(
    TERMINAL_SECTION_TIMING.activationTotalDesktopMs >= 750 &&
      TERMINAL_SECTION_TIMING.activationTotalDesktopMs <= 1100
  );
  assert.ok(
    TERMINAL_SECTION_TIMING.commandAckMs >= 80 &&
      TERMINAL_SECTION_TIMING.commandAckMs <= 140
  );
  assert.ok(
    TERMINAL_SECTION_TIMING.responseEnterMs >= 160 &&
      TERMINAL_SECTION_TIMING.responseEnterMs <= 280
  );
  assert.ok(
    TERMINAL_SECTION_TIMING.commandSettleTotalMs >= 300 &&
      TERMINAL_SECTION_TIMING.commandSettleTotalMs <= 450
  );

  const termSrc = readFileSync(
    new URL(
      '../src/components/sections/home/InteractiveTerminalSection.tsx',
      import.meta.url
    ),
    'utf8'
  );
  const rowSrc = readFileSync(
    new URL('../src/components/sections/home/TerminalEntryRow.tsx', import.meta.url),
    'utf8'
  );
  const css = readFileSync(
    new URL('../src/styles/surfaces.css', import.meta.url),
    'utf8'
  );

  assert.ok(termSrc.includes('showIdleCursor = !isInputFocused && inputValue.length === 0'));
  assert.ok(termSrc.includes('caret-primary'));
  assert.ok(termSrc.includes('cancelEntranceIfActive'));
  assert.ok(termSrc.includes('window.getSelection()'));
  assert.ok(termSrc.includes("sectionId: 'interactive-terminal'"));
  assert.equal(termSrc.includes('dangerouslySetInnerHTML'), false);
  assert.ok(rowSrc.includes('memo(function TerminalEntryRow'));
  assert.equal(rowSrc.includes('dangerouslySetInnerHTML'), false);

  for (const cls of [
    '.e5-term-shell',
    '.e5-term-boot-rail',
    '.e5-term-exec-rail',
    '.e5-term-entry-enter',
    '.e5-term-line',
    '.e5-term-ack-dot',
  ]) {
    const matches = css.split(cls).length - 1;
    assert.ok(
      matches >= 4,
      `Expected ${cls} in active + reduced + paused + hidden safety nets (got ${matches})`
    );
  }
});
