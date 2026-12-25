import type { CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { LinkButton } from '@/components/ui/Button';
import { InterruptedRule } from '@/components/ui/InterruptedRule';
import { MediaFrame } from '@/components/ui/MediaFrame';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { homeGalleryPreviewSlots } from '@/data/gallery';
import { GALLERY_SECTION_TIMING } from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';
import type { GalleryItem } from '@/types/content';
import { cn } from '@/utils/cn';

interface SupportingCardProps {
  item: GalleryItem;
  idx: number;
  fallbackLabel: string;
  hoverBorderClass: string;
  accentTextClass: string;
  cornerAccent: 'cyan' | 'lime';
  seamColorHex: string;
}

function SupportingGalleryCard({
  item,
  idx,
  fallbackLabel,
  hoverBorderClass,
  accentTextClass,
  cornerAccent,
  seamColorHex,
}: SupportingCardProps) {
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: `gallery-frame-${item.id}`,
      triggerLineRatio: GALLERY_SECTION_TIMING.supportingTriggerLineRatio,
    });

  const desktopDelay =
    GALLERY_SECTION_TIMING.supportingDelaysDesktopMs[idx] ?? 120;

  const cardStyle = {
    '--gal-delay-desktop': `${desktopDelay}ms`,
    '--gal-delay-mobile': '0ms',
    '--gal-aperture-offset': `${GALLERY_SECTION_TIMING.supportingApertureOffsetMs}ms`,
    '--gal-aperture-duration': `${GALLERY_SECTION_TIMING.supportingApertureDurationMs}ms`,
    '--gal-seam-color': seamColorHex,
  } as CSSProperties;

  return (
    <figure
      ref={ref}
      data-reveal={phase}
      data-reveal-group={`gallery-support-${idx}`}
      style={cardStyle}
      onFocusCapture={onFocusCapture}
      className={cn(
        'e3-gal-support grow group relative bg-surface-container-low border border-outline rounded-sm overflow-hidden flex flex-col transition-colors duration-state-change',
        hoverBorderClass
      )}
    >
      <MediaFrame
        src={item.imageSrc}
        alt={item.caption}
        aspect="16/10"
        placeholderLabel="SUPPORTING PHOTOGRAPH SLOT"
        placeholderKind="image"
        cornerAccent={cornerAccent}
        choreographed
        overlaySlot={
          phase === 'revealing' ? (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
              <div className="e3-gal-shutter e3-gal-shutter-top absolute inset-x-0 top-0 h-1/2" />
              <div className="e3-gal-shutter e3-gal-shutter-bottom absolute inset-x-0 bottom-0 h-1/2" />
            </div>
          ) : null
        }
        className="lg:aspect-auto lg:grow lg:min-h-36"
      />
      <figcaption className="shrink-0 px-gutter-lg py-gutter-sm border-t border-outline flex flex-col gap-gutter-xs sm:flex-row sm:items-baseline sm:justify-between sm:gap-gutter-md">
        <span className="e3-gal-caption min-w-0 flex-1 font-body text-body-md text-on-surface-variant text-pretty">
          {item.caption}
        </span>
        <span
          onAnimationEnd={
            phase === 'revealing'
              ? () => onRevealComplete()
              : undefined
          }
          className={cn(
            'e3-gal-index shrink-0 whitespace-nowrap font-mono text-mono-xs uppercase',
            accentTextClass
          )}
        >
          {item.dateLabel ?? fallbackLabel}
        </span>
      </figcaption>
    </figure>
  );
}

export function GalleryPreviewSection() {
  const [dominantFrame, frameB, frameC] = homeGalleryPreviewSlots;

  const {
    ref: headerRef,
    phase: headerPhase,
    onFocusCapture: onHeaderFocusCapture,
    onRevealComplete: onHeaderRevealComplete,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'gallery-header',
    triggerLineRatio: GALLERY_SECTION_TIMING.headerTriggerLineRatio,
  });

  const {
    ref: primaryRef,
    phase: primaryPhase,
    onFocusCapture: onPrimaryFocusCapture,
    onRevealComplete: onPrimaryRevealComplete,
  } = useScrollReveal<HTMLElement>({
    sectionId: 'gallery-primary',
    triggerLineRatio: GALLERY_SECTION_TIMING.primaryTriggerLineRatio,
  });

  const primaryStyle = {
    '--gal-aperture-offset': `${GALLERY_SECTION_TIMING.primaryApertureDelayMs}ms`,
    '--gal-aperture-duration': `${GALLERY_SECTION_TIMING.primaryApertureDurationMs}ms`,
    '--gal-caption-offset': `${GALLERY_SECTION_TIMING.primaryCaptionDelayMs}ms`,
    '--gal-index-offset': `${GALLERY_SECTION_TIMING.primaryIndexDelayMs}ms`,
    '--gal-index-duration': `${GALLERY_SECTION_TIMING.primaryIndexDurationMs}ms`,
    '--gal-seam-color': 'rgba(0, 229, 153, 0.45)',
  } as CSSProperties;

  return (
    <section
      aria-labelledby="gallery-heading"
      data-section-motion="gallery"
      className="relative flex flex-col gap-gutter-xl pb-8 lg:pb-16"
    >
      <div
        ref={headerRef}
        data-reveal={headerPhase}
        data-reveal-group="gallery-header"
        onFocusCapture={onHeaderFocusCapture}
        className="flex flex-col gap-gutter-xl"
      >
        <InterruptedRule
          className="mb-gutter-sm"
          animateSignal={headerPhase === 'revealing'}
        />

        <SectionHeader
          eyebrow="08 // IN THE FRAME"
          title="Moments from campus."
          headingId="gallery-heading"
          choreographed
          onHeadlineAnimationEnd={
            headerPhase === 'revealing'
              ? () => onHeaderRevealComplete()
              : undefined
          }
          rightSlot={
            <LinkButton to="/gallery" variant="secondary" size="md" className="px-5 py-2.5">
              <span>Explore Gallery</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
          }
        />
      </div>

      {/* Asymmetric Editorial Photography Showcase (Phase B caption-clipping fix preserved) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {dominantFrame ? (
          <figure
            ref={primaryRef}
            data-reveal={primaryPhase}
            data-reveal-group="gallery-primary"
            style={primaryStyle}
            onFocusCapture={onPrimaryFocusCapture}
            className="e3-gal-primary lg:col-span-7 group relative bg-surface-container-low border border-outline-strong rounded-sm overflow-hidden flex flex-col transition-colors duration-state-change hover:border-primary"
          >
            <MediaFrame
              src={dominantFrame.imageSrc}
              alt={dominantFrame.caption}
              aspect="16/10"
              placeholderLabel="CAMPUS PHOTOGRAPH SLOT"
              placeholderSublabel="16:10 Landscape · Hackathon & Build Sprint Frame"
              placeholderKind="camera"
              cornerAccent="primary"
              allCorners
              choreographed
              overlaySlot={
                primaryPhase === 'revealing' ? (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
                    <div className="e3-gal-shutter e3-gal-shutter-top absolute inset-x-0 top-0 h-1/2" />
                    <div className="e3-gal-shutter e3-gal-shutter-bottom absolute inset-x-0 bottom-0 h-1/2" />
                  </div>
                ) : null
              }
              className="lg:grow"
            />
            <figcaption className="shrink-0 px-gutter-lg py-gutter-md border-t border-outline flex flex-col gap-gutter-xs sm:flex-row sm:items-baseline sm:justify-between sm:gap-gutter-md">
              <span className="e3-gal-primary-caption min-w-0 flex-1 font-body text-body-md text-on-surface text-pretty">
                {dominantFrame.caption}
              </span>
              <span
                onAnimationEnd={
                  primaryPhase === 'revealing'
                    ? () => onPrimaryRevealComplete()
                    : undefined
                }
                className="e3-gal-primary-index shrink-0 whitespace-nowrap font-mono text-mono-xs text-primary uppercase"
              >
                {dominantFrame.dateLabel ?? 'ARCHIVE // 01'}
              </span>
            </figcaption>
          </figure>
        ) : null}

        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          {frameB ? (
            <SupportingGalleryCard
              item={frameB}
              idx={0}
              fallbackLabel="ARCHIVE // 02"
              hoverBorderClass="hover:border-cyan-rim"
              accentTextClass="text-cyan-rim"
              cornerAccent="cyan"
              seamColorHex="rgba(34, 211, 238, 0.45)"
            />
          ) : null}

          {frameC ? (
            <SupportingGalleryCard
              item={frameC}
              idx={1}
              fallbackLabel="ARCHIVE // 03"
              hoverBorderClass="hover:border-lime-highlight"
              accentTextClass="text-lime-highlight"
              cornerAccent="lime"
              seamColorHex="rgba(181, 255, 77, 0.42)"
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}
