import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');

test('F2 resolves F1 residuals: modal award wrap, banner text-balance, and non-zero heading keyframes', () => {
  const modal = read('../src/components/ui/AchievementDetailModal.tsx');
  assert.equal(modal.includes('text-primary uppercase truncate'), false);
  assert.ok(modal.includes('w-11 h-11'));
  assert.ok(modal.includes('createPortal('));
  assert.ok(modal.includes('break-words'));

  const banner = read('../src/components/ui/PageClosingBanner.tsx');
  assert.ok(banner.includes('type-headline-fluid text-on-surface text-balance'));

  const css = read('../src/styles/surfaces.css');
  for (const keyframe of [
    'e3-headline-line',
    'e3-headline-line-desktop',
    'e3-close-headline-mobile',
    'e3-close-headline-desktop',
  ]) {
    const start = css.indexOf(`@keyframes ${keyframe}`);
    assert.ok(start > -1, `${keyframe} should exist`);
    const fromBlock = css.slice(start, css.indexOf('}', css.indexOf('from', start)) + 1);
    assert.equal(
      /opacity:\s*0\s*;/.test(fromBlock),
      false,
      `${keyframe} must not start at opacity: 0`
    );
  }
  assert.ok(css.includes('svg g[role="button"]:focus-visible > circle'));
  assert.ok(css.includes('stroke: #B5FF4D;'));
});

test('F2 enforces modal background isolation, portal lightbox live announcements, and SPA route focus', () => {
  const dialogHook = read('../src/hooks/useAccessibleDialog.ts');
  assert.ok(dialogHook.includes("appRoot.setAttribute('inert', '')"));
  assert.ok(dialogHook.includes("appRoot.setAttribute('aria-hidden', 'true')"));
  assert.ok(dialogHook.includes("appRoot.removeAttribute('inert')"));
  assert.ok(dialogHook.includes("appRoot.removeAttribute('aria-hidden')"));

  const lightbox = read('../src/components/ui/GalleryLightbox.tsx');
  assert.ok(lightbox.includes('createPortal('));
  assert.ok(lightbox.includes('aria-live="polite"'));
  assert.ok(lightbox.includes('Photograph '));

  const scrollMgr = read('../src/components/layout/ScrollManager.tsx');
  assert.ok(scrollMgr.includes("getElementById('main-content')?.focus({ preventScroll: true })"));
  assert.ok(scrollMgr.includes('isRouteTransition'));

  const navbar = read('../src/components/layout/Navbar.tsx');
  assert.ok(navbar.includes('(min-width: 1024px)'));
  assert.ok(navbar.includes('setOpenForPath(null)'));
});

test('F2 upgrades interactive SVGs, terminal label-in-name, footer contrast, and filter live regions', () => {
  for (const svgFile of [
    'TeamHeroTopologySvg.tsx',
    'TeamCollaborationTopologySvg.tsx',
    'EventProtocolSvg.tsx',
    'ExplodedStackSvg.tsx',
    'EngineeringEcosystemSvg.tsx',
    'CommunityGraphSvg.tsx',
  ]) {
    const content = read(`../src/components/visualizations/${svgFile}`);
    assert.equal(content.includes('role="img"'), false, `${svgFile} must not wrap interactive buttons in role="img"`);
    assert.ok(content.includes('role="group"'), `${svgFile} should use role="group"`);
    assert.ok(content.includes('aria-pressed='), `${svgFile} chips and nodes must expose aria-pressed`);
  }

  const terminal = read('../src/components/sections/home/InteractiveTerminalSection.tsx');
  assert.equal(terminal.includes('aria-label="Developer terminal command input"'), false);
  assert.ok(terminal.includes('Developer terminal command input'));
  assert.ok(terminal.includes('has-[input:focus-visible]:ring-2'));

  const footer = read('../src/components/layout/Footer.tsx');
  assert.equal(footer.includes('text-on-surface-variant/75'), false);
  assert.ok(footer.includes('text-on-surface-variant/80'));

  for (const sectionFile of [
    'events/EventsSections.tsx',
    'projects/ProjectsSections.tsx',
    'team/TeamSections.tsx',
    'achievements/AchievementsSections.tsx',
    'gallery/GallerySections.tsx',
  ]) {
    const content = read(`../src/components/sections/${sectionFile}`);
    assert.ok(
      content.includes('role="status"') && content.includes('aria-live="polite"'),
      `${sectionFile} must announce filter result counts politely`
    );
  }
});
