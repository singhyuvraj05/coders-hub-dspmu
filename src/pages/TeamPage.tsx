import { AtmosphericBackdrop } from '@/components/layout/AtmosphericBackdrop';
import {
  GuidanceLeadershipSection,
  TeamDirectoryAndTopology,
  TeamHeroSection,
} from '@/components/sections/team/TeamSections';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function TeamPage() {
  useDocumentTitle(
    "Our Team — Coder's Hub DSPMU",
    "Meet the faculty coordinators, student leadership, technical builders, and organizers behind Coder's Hub DSPMU."
  );

  return (
    <div className="relative w-full bg-surface overflow-hidden flex flex-col">
      <AtmosphericBackdrop route="team" />

      <div className="relative z-10 flex flex-col">
        <TeamHeroSection />
        <GuidanceLeadershipSection />
        <TeamDirectoryAndTopology />
      </div>
    </div>
  );
}
