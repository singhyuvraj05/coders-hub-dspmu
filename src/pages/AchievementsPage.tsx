import { AtmosphericBackdrop } from '@/components/layout/AtmosphericBackdrop';
import { AchievementsExperience } from '@/components/sections/achievements/AchievementsSections';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function AchievementsPage() {
  useDocumentTitle(
    "Achievements — Coder's Hub DSPMU",
    "Explore the Hall of Fame, competition recognitions, and chronological legacy of Coder's Hub DSPMU."
  );

  return (
    <div className="relative w-full bg-surface overflow-hidden flex flex-col">
      <AtmosphericBackdrop route="achievements" />

      <div className="relative z-10 flex flex-col">
        <AchievementsExperience />
      </div>
    </div>
  );
}
