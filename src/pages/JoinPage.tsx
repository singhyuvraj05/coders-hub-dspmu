import { AtmosphericBackdrop } from '@/components/layout/AtmosphericBackdrop';
import {
  ChannelsAndStatusSection,
  JoinClosingSection,
  JoinFaqSection,
  JoinHeroSection,
  OnboardingJourneySection,
  WhyJoinSection,
} from '@/components/sections/join/JoinSections';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function JoinPage() {
  useDocumentTitle(
    "Join Us — Coder's Hub DSPMU",
    "Learn how to join Coder's Hub DSPMU, explore membership benefits, recruitment status, and official channels."
  );

  return (
    <div className="relative w-full bg-surface overflow-hidden flex flex-col">
      <AtmosphericBackdrop route="join" />

      <div className="relative z-10 flex flex-col">
        <JoinHeroSection />
        <WhyJoinSection />
        <OnboardingJourneySection />
        <ChannelsAndStatusSection />
        <JoinFaqSection />
        <JoinClosingSection />
      </div>
    </div>
  );
}
