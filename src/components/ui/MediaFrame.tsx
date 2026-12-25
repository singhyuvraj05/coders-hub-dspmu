import type { ReactNode } from 'react';
import { Camera, Image as ImageIcon, Monitor, User } from 'lucide-react';
import { cn } from '@/utils/cn';

type MediaAspect = 'video' | '16/10' | '21/9' | '4/3' | '4/5' | 'auto';
type CornerAccent = 'primary' | 'cyan' | 'lime' | 'muted';
type PlaceholderKind = 'camera' | 'image' | 'screen' | 'portrait';

const aspectClasses: Record<MediaAspect, string> = {
  video: 'aspect-video',
  '16/10': 'aspect-[16/10]',
  '21/9': 'aspect-[21/9]',
  '4/3': 'aspect-[4/3]',
  '4/5': 'aspect-[4/5]',
  auto: '',
};

const cornerBorderClasses: Record<CornerAccent, string> = {
  primary: 'border-primary',
  cyan: 'border-cyan-rim',
  lime: 'border-lime-highlight',
  muted: 'border-outline-strong',
};

interface MediaFrameProps {
  src: string | null;
  objectPosition?: string;
  fit?: 'cover' | 'contain';
  initials?: string;
  alt: string;
  aspect?: MediaAspect;
  placeholderLabel: string;
  placeholderSublabel?: string;
  placeholderKind?: PlaceholderKind;
  cornerAccent?: CornerAccent;
  allCorners?: boolean;
  /** Opt-in corner/content motion classes activated only under a `[data-reveal]` ancestor. */
  choreographed?: boolean;
  /** Optional non-interactive clipped overlay slot (e.g., single-pass technical sweep). */
  overlaySlot?: ReactNode;
  className?: string;
}

export function MediaFrame({
  src,
  alt,
  objectPosition,
  fit = 'cover',
  initials,
  aspect = 'video',
  placeholderLabel,
  placeholderSublabel,
  placeholderKind = 'camera',
  cornerAccent = 'primary',
  allCorners = false,
  choreographed = false,
  overlaySlot,
  className,
}: MediaFrameProps) {
  const cornerBorder = cornerBorderClasses[cornerAccent];

  const PlaceholderIcon =
    placeholderKind === 'portrait'
      ? User
      : placeholderKind === 'screen'
        ? Monitor
        : placeholderKind === 'image'
          ? ImageIcon
          : Camera;

  return (
    <div
      className={cn(
        'relative w-full bg-surface-container flex flex-col items-center justify-center gap-gutter-xs p-gutter-lg overflow-hidden',
        aspectClasses[aspect],
        className
      )}
    >
      <div
        aria-hidden="true"
        data-corner={choreographed ? 'tl' : undefined}
        className={cn(
          'absolute z-10 top-3 left-3 w-3 h-3 border-t border-l origin-top-left',
          cornerBorder,
          choreographed && 'e3-media-corner'
        )}
      />
      <div
        aria-hidden="true"
        data-corner={choreographed ? 'br' : undefined}
        className={cn(
          'absolute z-10 bottom-3 right-3 w-3 h-3 border-b border-r origin-bottom-right',
          cornerBorder,
          choreographed && 'e3-media-corner'
        )}
      />
      {allCorners ? (
        <>
          <div
            aria-hidden="true"
            data-corner={choreographed ? 'tr' : undefined}
            className={cn(
              'absolute z-10 top-3 right-3 w-3 h-3 border-t border-r origin-top-right',
              cornerBorder,
              choreographed && 'e3-media-corner'
            )}
          />
          <div
            aria-hidden="true"
            data-corner={choreographed ? 'bl' : undefined}
            className={cn(
              'absolute z-10 bottom-3 left-3 w-3 h-3 border-b border-l origin-bottom-left',
              cornerBorder,
              choreographed && 'e3-media-corner'
            )}
          />
        </>
      ) : null}

      {overlaySlot}

      {src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          style={{ objectPosition: objectPosition ?? (placeholderKind === 'portrait' ? '50% 12%' : undefined) }}
          className={cn(
            'absolute inset-0 w-full h-full',
            fit === 'contain' ? 'object-contain' : 'object-cover',
            choreographed && 'e3-media-img'
          )}
        />
      ) : initials ? (
        <span aria-hidden="true" className="font-display text-6xl text-primary tracking-tight">{initials}</span>
      ) : (
        <div
          className={cn(
            'flex flex-col items-center justify-center gap-gutter-xs',
            choreographed && 'e3-media-content'
          )}
        >
          <PlaceholderIcon
            className={cn(
              'text-on-surface-variant',
              placeholderKind === 'portrait' ? 'w-11 h-11 text-outline-strong' : 'w-8 h-8'
            )}
            aria-hidden="true"
          />
          <span className="font-mono text-mono-xs sm:text-mono-sm text-on-surface-variant text-center uppercase">
            {placeholderLabel}
          </span>
          {placeholderSublabel ? (
            <span className="font-mono text-mono-xs text-on-surface-variant/80 text-center">
              {placeholderSublabel}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}
