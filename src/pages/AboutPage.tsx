import { AtmosphericBackdrop } from '@/components/layout/AtmosphericBackdrop';
import {
  AboutHeroSection,
  JourneyTimelineSection,
  MissionVisionSection,
  ValuesNetworkSection,
} from '@/components/sections/about/AboutSections';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function AboutPage() {
  useDocumentTitle(
    "About Us — Coder's Hub DSPMU",
    "Learn about Coder's Hub DSPMU — the student developer collective at Dr. Shyama Prasad Mukherjee University, Ranchi."
  );

  return (
    <div className="relative w-full bg-surface overflow-hidden flex flex-col">
      <AtmosphericBackdrop route="about" />

      <div className="relative z-10 flex flex-col">
        <AboutHeroSection />
        <MissionVisionSection />
        <ValuesNetworkSection />
        <JourneyTimelineSection />
      </div>
    </div>
  );
}
