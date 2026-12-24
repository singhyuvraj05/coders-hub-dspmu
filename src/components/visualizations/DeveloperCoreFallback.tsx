import { homeHeroContent } from '@/data/home';
import { cn } from '@/utils/cn';

interface DeveloperCoreFallbackProps {
  className?: string;
}

/**
 * Pixel-matched transparent RGBA poster captured directly from the live WebGL
 * Developer Shield at its exact initial camera pose, scale, lighting, and orbital angle.
 */
export function DeveloperCoreFallback({ className }: DeveloperCoreFallbackProps) {
  return (
    <img
      src={homeHeroContent.shieldImageSrc}
      alt={homeHeroContent.shieldImageAlt}
      width={1024}
      height={768}
      decoding="sync"
      fetchPriority="high"
      className={cn(
        'w-full h-full object-contain select-none pointer-events-none',
        className
      )}
    />
  );
}
