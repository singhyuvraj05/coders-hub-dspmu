import { AtmosphericBackdrop } from '@/components/layout/AtmosphericBackdrop';
import { AchievementsLedgerSection } from '@/components/sections/home/AchievementsLedgerSection';
import { ClosingCtaSection } from '@/components/sections/home/ClosingCtaSection';
import { FeaturedEventsSection } from '@/components/sections/home/FeaturedEventsSection';
import { FeaturedProjectsSection } from '@/components/sections/home/FeaturedProjectsSection';
import { GalleryPreviewSection } from '@/components/sections/home/GalleryPreviewSection';
import { HeroSection } from '@/components/sections/home/HeroSection';
import { InteractiveTerminalSection } from '@/components/sections/home/InteractiveTerminalSection';
import { IntroStatsSection } from '@/components/sections/home/IntroStatsSection';
import { TeamPreviewSection } from '@/components/sections/home/TeamPreviewSection';
import { WhatWeDoSection } from '@/components/sections/home/WhatWeDoSection';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function HomePage() {
  useDocumentTitle(
    "Coder's Hub DSPMU — The Developer Collective",
    'Official student coding club of Dr. Shyama Prasad Mukherjee University, Ranchi. Where curiosity becomes code, ideas become innovations, and students become builders.'
  );

  return (
    <div className="flex flex-col w-full bg-surface">
      {/* Frame-Breaker Hero */}
      <HeroSection />

      {/* Continuous Technical Grid & Atmospheric Backdrop for Sections 01–09 */}
      <div className="relative w-full bg-surface overflow-hidden">
        <AtmosphericBackdrop route="home" />

        <div className="relative z-10 w-full px-page-margin-mobile sm:px-8 xl:px-page-margin py-section lg:py-16 flex flex-col gap-20 lg:gap-24">
          <IntroStatsSection />
          <WhatWeDoSection />
          <FeaturedEventsSection />
          <FeaturedProjectsSection />
          <InteractiveTerminalSection />
          <TeamPreviewSection />
          <AchievementsLedgerSection />
          <GalleryPreviewSection />
        </div>

        <ClosingCtaSection />
      </div>
    </div>
  );
}
