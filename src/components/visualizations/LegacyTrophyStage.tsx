import { lazy } from 'react';
import { SpatialStageShell } from './shared/SpatialStageShell';

const LazyLegacyTrophyCanvas = lazy(() => import('./LegacyTrophyCanvas'));

const TROPHY_ALT =
  'Sculptural brushed-titanium monolith trophy with emerald fissures, cyan crown crest, split pedestal, and dual intersecting orbital bands';

export function LegacyTrophyStage() {
  return (
    <SpatialStageShell
      ariaLabel={TROPHY_ALT}
      aspectClass="aspect-square"
      className="max-w-sm lg:max-w-md"
      fallback={
        <img
          src="/assets/trophy/trophy-sculpture.png"
          alt={TROPHY_ALT}
          width={1024}
          height={1024}
          className="w-full h-full object-contain select-none"
        />
      }
      renderCanvas={(slotProps) => <LazyLegacyTrophyCanvas {...slotProps} />}
    />
  );
}
