import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('E4.1 InnerHero top-alignment anchors Events, Projects, and Team independently of tall SVGs', () => {
  const innerHero = readFileSync(
    new URL('../src/components/ui/InnerHero.tsx', import.meta.url),
    'utf8'
  );
  const eventsSrc = readFileSync(
    new URL('../src/components/sections/events/EventsSections.tsx', import.meta.url),
    'utf8'
  );
  const projectsSrc = readFileSync(
    new URL('../src/components/sections/projects/ProjectsSections.tsx', import.meta.url),
    'utf8'
  );
  const teamSrc = readFileSync(
    new URL('../src/components/sections/team/TeamSections.tsx', import.meta.url),
    'utf8'
  );
  const achSrc = readFileSync(
    new URL(
      '../src/components/sections/achievements/AchievementsSections.tsx',
      import.meta.url
    ),
    'utf8'
  );

  assert.ok(innerHero.includes("align?: 'center' | 'start'"));
  assert.ok(innerHero.includes("align === 'start' ? 'lg:items-start' : 'items-center'"));
  assert.ok(eventsSrc.includes('align="start"'));
  assert.ok(projectsSrc.includes('align="start"'));
  assert.ok(teamSrc.includes('align="start"'));
  // Approved Achievements hero keeps its default centered composition
  assert.equal(achSrc.includes('align="start"'), false);
  assert.ok(teamSrc.includes("Coder's\\u00a0Hub\\u00a0DSPMU"));
});

test('E4.1 interactive SVG readouts use CSS grid stacking for zero layout shift and balanced chips', () => {
  for (const rel of [
    '../src/components/visualizations/EventProtocolSvg.tsx',
    '../src/components/visualizations/ExplodedStackSvg.tsx',
    '../src/components/visualizations/TeamHeroTopologySvg.tsx',
    '../src/components/visualizations/TeamCollaborationTopologySvg.tsx',
    '../src/components/visualizations/CommunityGraphSvg.tsx',
  ]) {
    const src = readFileSync(new URL(rel, import.meta.url), 'utf8');
    assert.ok(
      src.includes('col-start-1 row-start-1'),
      `Expected grid-stacked description in ${rel}`
    );
  }

  const teamHeroSvg = readFileSync(
    new URL('../src/components/visualizations/TeamHeroTopologySvg.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(
    teamHeroSvg.includes(
      'grid grid-cols-3 sm:grid-cols-[1.45fr_1.05fr_1.15fr_0.85fr_0.9fr_0.9fr]'
    )
  );
});

test('E4.1 fixes Navbar jitter, GalleryLightbox backdrop bleed, hashchange scrolling, and keeps prototype isolated', () => {
  const navbar = readFileSync(
    new URL('../src/components/layout/Navbar.tsx', import.meta.url),
    'utf8'
  );
  const lightbox = readFileSync(
    new URL('../src/components/ui/GalleryLightbox.tsx', import.meta.url),
    'utf8'
  );
  const scrollMgr = readFileSync(
    new URL('../src/components/layout/ScrollManager.tsx', import.meta.url),
    'utf8'
  );
  const joinSections = readFileSync(
    new URL('../src/components/sections/join/JoinSections.tsx', import.meta.url),
    'utf8'
  );
  const protoApp = readFileSync(
    new URL('../assets-src/gateway/e41-prototype/GatewayE41PrototypeApp.tsx', import.meta.url),
    'utf8'
  );

  // Navbar reserves intrinsic active width
  assert.ok(navbar.includes('inline-grid place-items-center'));
  assert.ok(navbar.includes('text-label-lg invisible'));

  // GalleryLightbox uses opaque obsidian backdrop (zero underlying text bleed)
  assert.equal(lightbox.includes('bg-surface/95'), false);
  assert.ok(lightbox.includes('fixed inset-0 z-50 bg-surface '));

  // ScrollManager handles same-route hashchange events cleanly
  assert.ok(scrollMgr.includes("window.addEventListener('hashchange'"));

  // Production Join Us preserves D3.3 stage untouched; prototype stays in assets-src/
  assert.ok(joinSections.includes('<DigitalGatewayStage isCtaEngaged={isPrimaryCtaEngaged} />'));
  assert.ok(joinSections.includes('max-height:780px)]:min-h-0'));
  assert.ok(protoApp.includes('Gateway3DMonument'));
});
