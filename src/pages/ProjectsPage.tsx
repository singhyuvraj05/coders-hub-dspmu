import { AtmosphericBackdrop } from '@/components/layout/AtmosphericBackdrop';
import {
  EngineeringStackSection,
  FlagshipProjectShowcaseSection,
  ProjectsExplorerSection,
  ProjectsHeroSection,
} from '@/components/sections/projects/ProjectsSections';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function ProjectsPage() {
  useDocumentTitle(
    "Projects — Coder's Hub DSPMU",
    "Discover student-built software, open-source repositories, and engineering architecture from Coder's Hub DSPMU."
  );

  return (
    <div className="relative w-full bg-surface overflow-hidden flex flex-col">
      <AtmosphericBackdrop route="projects" />

      <div className="relative z-10 flex flex-col">
        <ProjectsHeroSection />
        <FlagshipProjectShowcaseSection />
        <ProjectsExplorerSection />
        <EngineeringStackSection />
      </div>
    </div>
  );
}
