import { lazy } from 'react';
import { homeHeroContent } from '@/data/home';
import { DeveloperCoreFallback } from './DeveloperCoreFallback';
import { SpatialStageShell } from './shared/SpatialStageShell';

const LazyDeveloperCoreCanvas = lazy(() => import('./DeveloperCoreCanvas'));

interface DeveloperCoreStageProps {
  entranceStartMs?: number | null;
}

export function DeveloperCoreStage({
  entranceStartMs = null,
}: DeveloperCoreStageProps) {
  return (
    <SpatialStageShell
      ariaLabel={homeHeroContent.shieldImageAlt}
      aspectClass="aspect-[4/3]"
      instantHandoff
      fallback={<DeveloperCoreFallback />}
      renderCanvas={(slotProps) => (
        <LazyDeveloperCoreCanvas
          {...slotProps}
          entranceStartMs={entranceStartMs}
        />
      )}
    />
  );
}
