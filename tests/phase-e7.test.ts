import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { INTERACTION_TIMING } from '../src/motion/tokens.ts';

function collectSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      results.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx|css)$/.test(entry)) {
      results.push(full);
    }
  }
  return results;
}

test('E7 interaction timing contracts stay inside approved envelopes and avoid transition-all', () => {
  assert.ok(INTERACTION_TIMING.pressMs >= 70 && INTERACTION_TIMING.pressMs <= 110);
  assert.ok(INTERACTION_TIMING.hoverMs >= 140 && INTERACTION_TIMING.hoverMs <= 220);
  assert.ok(
    INTERACTION_TIMING.cardHoverMs >= 180 && INTERACTION_TIMING.cardHoverMs <= 260
  );
  assert.ok(
    INTERACTION_TIMING.dialogEnterMs >= 180 &&
      INTERACTION_TIMING.dialogEnterMs <= 260
  );
  assert.ok(
    INTERACTION_TIMING.dialogExitMs >= 120 && INTERACTION_TIMING.dialogExitMs <= 180
  );

  const srcFiles = collectSourceFiles('src');
  for (const file of srcFiles) {
    const text = readFileSync(file, 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '');
    assert.equal(
      /transition-all|transition:\s*all/.test(text),
      false,
      `Forbidden transition-all found in ${file}`
    );
  }
});

test('E7 gates pending card hovers, preserves active indicators, and keeps dialog/accordion accessibility', () => {
  const memberSrc = readFileSync(
    new URL('../src/components/ui/MemberProfileCard.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(memberSrc.includes("data-interactive={hasLinks ? 'true' : 'false'}"));
  assert.ok(memberSrc.includes('hasLinks && style.hoverBorderClass'));

  const teamPreviewSrc = readFileSync(
    new URL('../src/components/sections/home/TeamPreviewSection.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(teamPreviewSrc.includes("data-interactive={hasLinks ? 'true' : 'false'}"));

  const eventsSrc = readFileSync(
    new URL('../src/components/sections/events/EventsSections.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(
    eventsSrc.includes("data-interactive={eventItem.registrationUrl ? 'true' : 'false'}")
  );
  assert.ok(eventsSrc.includes("eventItem.registrationUrl && 'hover:border-primary'"));

  const projectsSrc = readFileSync(
    new URL('../src/components/sections/projects/ProjectsSections.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(
    projectsSrc.includes("project.githubUrl || project.liveDemoUrl ? 'true' : 'false'")
  );
  assert.ok(projectsSrc.includes('focus-visible:ring-2 focus-visible:ring-primary'));

  const filterSrc = readFileSync(
    new URL('../src/components/ui/FilterBar.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(filterSrc.includes('aria-pressed={isActive}'));
  assert.ok(filterSrc.includes('w-1.5 h-1.5 shrink-0 rounded-none'));
  assert.ok(filterSrc.includes("isActive ? 'bg-primary opacity-100' : 'bg-transparent opacity-0'"));
  assert.ok(filterSrc.includes("isActive ? 'bg-on-primary opacity-100' : 'bg-transparent opacity-0'"));
  assert.ok(filterSrc.includes('e7-press'));

  const faqSrc = readFileSync(
    new URL('../src/components/ui/FaqAccordion.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(faqSrc.includes('e7-accordion-grid'));
  assert.ok(faqSrc.includes('aria-expanded={isExpanded}'));
  assert.ok(faqSrc.includes('aria-hidden={!isExpanded}'));
  assert.ok(faqSrc.includes('inert={!isExpanded ? true : undefined}'));
  assert.equal(/(?<!aria-)hidden=\{!isExpanded\}/.test(faqSrc), false);

  const achModalSrc = readFileSync(
    new URL('../src/components/ui/AchievementDetailModal.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(achModalSrc.includes('e7-modal-backdrop'));
  assert.ok(achModalSrc.includes('e7-modal-panel'));
  assert.ok(achModalSrc.includes('bg-surface/95'));
  assert.ok(achModalSrc.includes('useAccessibleDialog'));

  const lightboxSrc = readFileSync(
    new URL('../src/components/ui/GalleryLightbox.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(lightboxSrc.includes('e7-modal-backdrop'));
  assert.ok(lightboxSrc.includes('e7-modal-panel'));
  assert.ok(lightboxSrc.includes('fixed inset-0 z-50 bg-surface '));
  assert.ok(lightboxSrc.includes('useAccessibleDialog'));

  const drawerSrc = readFileSync(
    new URL('../src/components/layout/MobileNavDrawer.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(drawerSrc.includes('e7-drawer-panel'));
  assert.ok(drawerSrc.includes("event.key === 'Escape'"));

  const css = readFileSync(
    new URL('../src/styles/surfaces.css', import.meta.url),
    'utf8'
  );
  assert.equal(css.includes('will-change:'), false);
  assert.ok(css.includes('.e3-team-card[data-interactive="true"]:hover'));
  assert.equal(css.includes('\n  .e3-team-card:hover {'), false);

  const e7Start = css.indexOf('Phase E7 — Premium Micro-Interactions');
  assert.ok(e7Start > 0);
  const e7Block = css.slice(e7Start);
  assert.ok(e7Block.includes('@media (hover: hover) and (pointer: fine)'));
  assert.ok(e7Block.includes('@media (prefers-reduced-motion: reduce)'));
  assert.ok(e7Block.includes('html[data-motion-state="paused"]'));
  assert.ok(e7Block.includes('html[data-motion-state="reduced"]'));
  assert.ok(e7Block.includes('html[data-tab-hidden="true"]'));

  for (const cls of [
    '.e7-press',
    '.e7-arrow-r',
    '.e7-arrow-l',
    '.e7-arrow-u',
    '.e7-arrow-d',
    '.e7-arrow-ur',
    '.e7-modal-backdrop',
    '.e7-modal-panel',
    '.e7-drawer-panel',
    '.e7-accordion-grid',
  ]) {
    const matches = e7Block.split(cls).length - 1;
    assert.ok(
      matches >= 5,
      `Expected ${cls} in active + reduced + paused + reduced-state + hidden blocks (got ${matches})`
    );
  }
});
