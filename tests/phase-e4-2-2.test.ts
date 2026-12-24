import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('E4.2.2 unifies hero architectural frames across Home, InnerHero, and Join Us', () => {
  const frameSrc = readFileSync(
    new URL('../src/components/ui/ArchitecturalFrame.tsx', import.meta.url),
    'utf8'
  );
  const innerHeroSrc = readFileSync(
    new URL('../src/components/ui/InnerHero.tsx', import.meta.url),
    'utf8'
  );
  const homeHeroSrc = readFileSync(
    new URL('../src/components/sections/home/HeroSection.tsx', import.meta.url),
    'utf8'
  );
  const joinSrc = readFileSync(
    new URL('../src/components/sections/join/JoinSections.tsx', import.meta.url),
    'utf8'
  );

  // Single shared frame component sets unified top-6 lg:top-10 rail offset
  assert.ok(frameSrc.includes('top-6 lg:top-10'));
  assert.ok(frameSrc.includes('left-4 lg:left-8 w-px bg-outline-strong'));
  assert.ok(frameSrc.includes('[@media(min-width:1024px)_and_(max-height:780px)]:h-10'));
  assert.ok(frameSrc.includes('hero-trace-left-pulse'));
  assert.ok(frameSrc.includes('e3-ih-rail-x'));

  // InnerHero delegates to shared ArchitecturalFrame (zero duplicated rail markup)
  assert.match(innerHeroSrc, /<ArchitecturalFrame\s+variant="editorial"/);
  assert.ok(innerHeroSrc.includes('compactVerticalRail'));
  assert.equal(innerHeroSrc.includes('w-2/5 h-px'), false);

  // Home Hero enables compact vertical rail clearance without dropping Energy Trace
  assert.ok(homeHeroSrc.includes('variant="hero"'));
  assert.ok(homeHeroSrc.includes('compactVerticalRail'));
  assert.ok(homeHeroSrc.includes('playEnergyTrace={playEnergyTrace}'));

  // Join Us replaces ad-hoc 40px corner ticks + border-x with shared ArchitecturalFrame
  assert.ok(joinSrc.includes('<ArchitecturalFrame'));
  assert.ok(joinSrc.includes('variant="editorial"'));
  assert.ok(joinSrc.includes('compactVerticalRail'));
  assert.equal(joinSrc.includes('border-x border-outline/60'), false);
  assert.equal(joinSrc.includes('w-10 h-px bg-primary'), false);
});
