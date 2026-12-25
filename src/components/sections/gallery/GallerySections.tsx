import { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowDown, ArrowUpRight, Images } from 'lucide-react';
import { EmptyStatePanel } from '@/components/ui/EmptyStatePanel';
import { FilterBar } from '@/components/ui/FilterBar';
import { GalleryLightbox } from '@/components/ui/GalleryLightbox';
import { MediaFrame } from '@/components/ui/MediaFrame';
import { PageClosingBanner } from '@/components/ui/PageClosingBanner';
import { SectionHeader } from '@/components/ui/SectionHeader';
import {
  galleryCategoryLabels,
  galleryCollections,
  galleryExplorerItems,
  galleryFilterOptions,
  galleryHeroFrames,
} from '@/data/gallery';
import { GALLERY_PAGE_TIMING } from '@/motion/scrollReveal';
import type { RevealPhase } from '@/motion/scrollReveal';
import { useScrollReveal } from '@/motion/useScrollReveal';
import type {
  GalleryCategory,
  GalleryCollection,
  GalleryItem,
} from '@/types/content';
import { cn } from '@/utils/cn';
import { useSearchParams } from 'react-router-dom';

export function GalleryHeroSection() {
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: 'gallery-page-hero',
      triggerLineRatio: 0.88,
    });

  return (
    <section
      ref={ref}
      aria-labelledby="gallery-hero-heading"
      data-reveal={phase}
      data-reveal-group="gallery-page-hero"
      onFocusCapture={onFocusCapture}
      className="relative px-page-margin-mobile sm:px-8 xl:px-page-margin py-20 lg:py-24 overflow-hidden flex flex-col items-center justify-center min-h-[540px] lg:min-h-[760px]"
    >
      {/* Perspective Grid Floor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 lg:h-64 overflow-hidden"
      >
        <div className="spatial-grid-floor w-full h-full" />
      </div>

      {/* Sparse Atmospheric Particles */}
      <div aria-hidden="true" className="e3-gp-particles pointer-events-none absolute inset-0">
        <span className="absolute top-12 sm:top-20 left-1/6 sm:left-1/4 w-1 h-1 bg-primary rounded-full" />
        <span className="absolute top-14 sm:top-36 right-1/6 sm:right-1/4 w-1.5 h-1.5 bg-cyan-rim rounded-full" />
        <span className="absolute bottom-24 sm:bottom-28 left-1/4 sm:left-1/3 w-1 h-1 bg-lime-highlight rounded-full" />
        <span className="absolute bottom-20 sm:bottom-24 right-1/4 sm:right-1/3 w-1 h-1 bg-primary rounded-full" />
      </div>

      {/* Floating Spatial Photographic Frames (Desktop Perimeter) */}
      {galleryHeroFrames.map((frame, idx) => (
        <div
          key={frame.id}
          aria-hidden="true"
          style={
            {
              '--gp-frame-delay': `${idx * GALLERY_PAGE_TIMING.heroFrameStaggerDesktopMs}ms`,
            } as CSSProperties
          }
          className={cn(
            'e3-gp-hero-frame hidden lg:flex pointer-events-none absolute overflow-hidden bg-surface-container-low border border-outline-strong rounded-sm flex-col items-center justify-center gap-gutter-xs p-gutter-md opacity-80',
            frame.positionClass
          )}
        >
          <img className="absolute inset-0 w-full h-full object-cover opacity-75" alt="" src={galleryCollections[idx]?.coverSrc ?? undefined} />
          <span className={cn('absolute w-2 h-2', frame.cornerClass)} />
          <span className="absolute bottom-0 left-0 bg-surface/90 px-2 py-1 font-mono text-mono-xs text-on-surface uppercase">
            {galleryCollections[idx]?.title}
          </span>
        </div>
      ))}

      {/* Centered Editorial Typography */}
      <div className="relative z-20 max-w-3xl mx-auto flex flex-col items-center text-center gap-gutter-md lg:gap-gutter-lg">
        <div className="e3-ih-eyebrow flex items-center gap-gutter-sm">
          <span aria-hidden="true" className="w-2 h-2 bg-primary shrink-0" />
          <p className="font-mono text-mono-xs sm:text-mono-sm text-primary uppercase">
            GALLERY // THROUGH THE LENS
          </p>
        </div>

        <h1
          id="gallery-hero-heading"
          className="type-hero-display text-on-surface tracking-tight text-balance"
        >
          <span className="block overflow-hidden pb-1 -mb-1">
            <span className="block e3-ih-line e3-ih-line-1">
              Beyond the screen.
            </span>
          </span>
          <span className="block text-primary overflow-hidden pb-2 -mb-2">
            <span className="block e3-ih-line e3-ih-line-2">
              Into the moments.
            </span>
          </span>
        </h1>

        <p
          onAnimationEnd={
            phase === 'revealing' ? () => onRevealComplete() : undefined
          }
          className="e3-ih-desc font-body text-body-md lg:text-body-lg text-on-surface-variant max-w-prose text-pretty"
        >
          Every frame holds a story. Every moment captures the curiosity,
          creativity and community behind Coder&apos;s Hub.
        </p>

        <div className="e3-jp-hero-ctas pt-gutter-sm">
          <a
            href="#captured-moments"
            className="inline-flex items-center gap-gutter-sm px-6 py-3 min-h-[44px] bg-surface-container-low border border-outline-strong text-on-surface font-label text-label-lg rounded-sm hover:border-primary hover:text-primary transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span>Explore the Gallery</span>
            <ArrowDown className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

const categoryStyle: Record<
  GalleryCategory,
  {
    textClass: string;
    hoverBorder: string;
    corner: 'primary' | 'cyan' | 'lime';
    seamColor: string;
  }
> = {
  hackathons: {
    textClass: 'text-primary',
    hoverBorder: 'group-hover:border-primary',
    corner: 'primary',
    seamColor: 'rgba(0, 229, 153, 0.5)',
  },
  community: {
    textClass: 'text-cyan-rim',
    hoverBorder: 'group-hover:border-cyan-rim',
    corner: 'cyan',
    seamColor: 'rgba(34, 211, 238, 0.5)',
  },
  codejam: {
    textClass: 'text-lime-highlight',
    hoverBorder: 'group-hover:border-lime-highlight',
    corner: 'lime',
    seamColor: 'rgba(181, 255, 77, 0.5)',
  },
  workshops: {
    textClass: 'text-primary',
    hoverBorder: 'group-hover:border-primary',
    corner: 'primary',
    seamColor: 'rgba(0, 229, 153, 0.5)',
  },
  seminars: {
    textClass: 'text-cyan-rim',
    hoverBorder: 'group-hover:border-cyan-rim',
    corner: 'cyan',
    seamColor: 'rgba(34, 211, 238, 0.5)',
  },
  competitions: {
    textClass: 'text-primary',
    hoverBorder: 'group-hover:border-primary',
    corner: 'primary',
    seamColor: 'rgba(0, 229, 153, 0.5)',
  },
};

function getMasonrySpanClass(
  item: GalleryItem,
  index: number,
  total: number,
  isAllView: boolean
): string {
  if (total === 1) return 'md:col-span-12 max-w-3xl';
  if (isAllView && total > 3 && index < 2) {
    return index === 0 ? 'md:col-span-7' : 'md:col-span-5';
  }
  if (item.aspect === '21/9') return 'md:col-span-12';
  // Use pairs for the final two or four frames so no row ends with a lone card.
  const remaining = isAllView && total > 3 ? total - 2 : total;
  const paired = remaining % 3 === 1 ? 4 : remaining % 3;
  return index >= total - paired ? 'md:col-span-6' : 'md:col-span-4';
}

const collectionAccentStyle: Record<
  'primary' | 'cyan' | 'lime',
  { textClass: string; linkClass: string }
> = {
  primary: {
    textClass: 'text-primary',
    linkClass: 'text-primary hover:text-lime-highlight',
  },
  cyan: {
    textClass: 'text-cyan-rim',
    linkClass: 'text-cyan-rim hover:text-lime-highlight',
  },
  lime: {
    textClass: 'text-lime-highlight',
    linkClass: 'text-lime-highlight hover:text-primary',
  },
};

function GalleryGridFrame({
  item,
  index,
  total,
  isAllView,
  forceRevealed,
  onOpenLightbox,
}: {
  item: GalleryItem;
  index: number;
  total: number;
  isAllView: boolean;
  forceRevealed: boolean;
  onOpenLightbox: (idx: number) => void;
}) {
  const style = categoryStyle[item.category];
  const spanClass = getMasonrySpanClass(item, index, total, isAllView);
  const isPortraitPair = isAllView && item.aspect === 'portrait';
  const frameAspect = isPortraitPair
    ? '4/3'
    : item.aspect === 'portrait'
      ? '4/5'
      : item.aspect;
  const categoryText =
    galleryCollections.find(album => album.id === item.collectionId)?.title ??
    galleryCategoryLabels[item.category];
  const isFeatured = item.aspect === '21/9' || index === 0;
  const revealId = `gallery-page-item-${item.id}`;

  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: revealId,
      hashTargets: ['captured-moments'],
      triggerLineRatio: GALLERY_PAGE_TIMING.itemTriggerLineRatio,
    });

  const effectivePhase: RevealPhase = forceRevealed ? 'revealed' : phase;
  const styleVars = {
    '--gp-delay-desktop': isFeatured
      ? '0ms'
      : `${(index % 3) * GALLERY_PAGE_TIMING.thumbStaggerDesktopMs}ms`,
    '--gp-delay-mobile': '0ms',
    '--gal-seam-color': style.seamColor,
    '--gal-aperture-duration': `${GALLERY_PAGE_TIMING.featuredShutterDurationMs}ms`,
    '--gal-aperture-offset': '140ms',
  } as CSSProperties;

  const shutterOverlay =
    isFeatured && effectivePhase === 'revealing' ? (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 flex flex-col overflow-hidden"
      >
        <div className="e3-gal-shutter e3-gal-shutter-top w-full h-1/2" />
        <div className="e3-gal-shutter e3-gal-shutter-bottom w-full h-1/2" />
      </div>
    ) : undefined;

  return (
    <figure
      ref={ref}
      data-reveal={effectivePhase}
      data-reveal-group={revealId}
      onFocusCapture={onFocusCapture}
      style={styleVars}
      className={cn(
        'group bg-surface-container-low border border-outline rounded-sm overflow-hidden flex flex-col',
        isFeatured ? 'e3-gp-featured' : 'e3-gp-thumb',
        spanClass
      )}
    >
      <button
        type="button"
        aria-label={`Open ${item.caption} in fullscreen viewer`}
        onClick={() => onOpenLightbox(index)}
        className={cn(
          'e7-gallery-trigger e7-press w-full flex flex-col text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
          'md:grow'
        )}
      >
        <MediaFrame
          src={item.imageSrc}
          alt={item.caption}
          aspect={frameAspect}
          objectPosition={item.aspect === 'portrait' ? '50% 27%' : undefined}
          placeholderLabel={
            item.aspect === '21/9'
              ? 'WIDE CINEMATIC PHOTOGRAPH SLOT · 21:9'
              : isPortraitPair
                ? 'TALL PORTRAIT PHOTOGRAPH SLOT'
                : 'PHOTOGRAPH SLOT'
          }
          placeholderKind="camera"
          cornerAccent={style.corner}
          allCorners={isFeatured}
          choreographed
          overlaySlot={shutterOverlay}
          className={cn(
            'transition-colors duration-state-change',
            style.hoverBorder,
            'md:grow'
          )}
        />
      </button>

      <figcaption className="shrink-0 px-gutter-md lg:px-gutter-lg py-gutter-sm border-t border-outline flex flex-col gap-gutter-xs">
        <span className="e3-gp-caption min-w-0 flex-1 font-body text-body-md text-on-surface-variant text-pretty">
          {item.caption}
        </span>
        <span
          onAnimationEnd={
            effectivePhase === 'revealing' ? () => onRevealComplete() : undefined
          }
          className={cn(
            'e3-gp-index whitespace-normal font-mono text-mono-xs uppercase',
            style.textClass
          )}
        >
          {item.dateLabel
            ? `${categoryText} · ${item.dateLabel}`
            : categoryText}
        </span>
      </figcaption>
    </figure>
  );
}

function GalleryCollectionCard({
  collection,
  index,
  onExplore,
}: {
  collection: GalleryCollection;
  index: number;
  onExplore: (category: string) => void;
}) {
  const accent = collectionAccentStyle[collection.accent];
  const revealId = `gallery-page-col-${collection.id}`;
  const { ref, phase, onFocusCapture, onRevealComplete } =
    useScrollReveal<HTMLElement>({
      sectionId: revealId,
      triggerLineRatio: GALLERY_PAGE_TIMING.itemTriggerLineRatio,
    });
  const styleVars = {
    '--gp-col-delay-desktop': `${(index % 3) * GALLERY_PAGE_TIMING.collectionStaggerDesktopMs}ms`,
    '--gp-col-delay-mobile': '0ms',
  } as CSSProperties;

  return (
    <article
      ref={ref}
      data-reveal={phase}
      data-reveal-group={revealId}
      onFocusCapture={onFocusCapture}
      style={styleVars}
      className="e3-gp-collection bg-surface-container-low border border-outline-strong rounded-sm p-gutter-lg flex flex-col justify-between gap-gutter-md"
    >
      <div className="flex flex-col gap-gutter-sm">
        <MediaFrame
          src={collection.coverSrc}
          alt={`${collection.title} album cover`}
          aspect="16/10"
          placeholderLabel="ALBUM COVER SLOT"
          placeholderKind="image"
          cornerAccent={collection.accent}
          choreographed
          className="border border-outline rounded-sm"
        />
        <div className="grid grid-cols-2 gap-gutter-sm">
          <MediaFrame
            src={collection.previewSrcs[0] ?? null}
            alt={`${collection.title} preview 01`}
            aspect="video"
            placeholderLabel="PREVIEW 01"
            placeholderKind="camera"
            cornerAccent="muted"
            className="border border-outline rounded-sm"
          />
          <MediaFrame
            src={collection.previewSrcs[1] ?? null}
            alt={`${collection.title} preview 02`}
            aspect="video"
            placeholderLabel="PREVIEW 02"
            placeholderKind="camera"
            cornerAccent="muted"
            className="border border-outline rounded-sm"
          />
        </div>
      </div>

      <div className="e3-gp-col-body flex flex-col gap-gutter-xs pt-gutter-xs grow">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span
            className={cn(
              'font-mono text-mono-xs uppercase',
              accent.textClass
            )}
          >
            {collection.dateLabel ?? 'CLUB ARCHIVE'}
          </span>
          <span className="font-mono text-mono-xs text-on-surface-variant uppercase tabular-nums">
            {collection.photoCount !== null && !collection.isPlaceholder
              ? `${collection.photoCount} PHOTOS`
              : collection.photoCount !== null
                ? `${collection.photoCount} RESERVED FRAMES`
                : 'RESERVED FRAMES PENDING'}
          </span>
        </div>
        <h3 className="font-display text-title-md text-on-surface">
          {collection.title}
        </h3>
        <p className="font-body text-body-md text-on-surface-variant text-pretty">
          {collection.description}
        </p>
      </div>

      <div
        onAnimationEnd={phase === 'revealing' ? () => onRevealComplete() : undefined}
        className="e3-gp-col-foot pt-gutter-sm border-t border-outline"
      >
        <button
          type="button"
          onClick={() => onExplore(collection.id)}
          className={cn(
            'inline-flex items-center gap-gutter-xs font-label text-label-md transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm min-h-[44px] sm:min-h-[36px] py-2 sm:py-1',
            accent.linkClass
          )}
        >
          <span>Explore Collection</span>
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

export function GalleryExperience() {
  const [params, setParams] = useSearchParams();
  const activeCategory = galleryCollections.find(album => album.id === params.get('album'))?.id ?? 'all';
  const setActiveCategory = (id: string) => setParams(id === 'all' ? {} : {album: id}, { preventScrollReset: true });
  const [hasFiltered, setHasFiltered] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const {
    ref: explorerHeaderRef,
    phase: explorerHeaderPhase,
    onFocusCapture: explorerHeaderFocus,
    onRevealComplete: explorerHeaderDone,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'gallery-page-explorer-header',
    hashTargets: ['captured-moments'],
    triggerLineRatio: 0.85,
  });

  const {
    ref: collectionsHeaderRef,
    phase: collectionsHeaderPhase,
    onFocusCapture: collectionsHeaderFocus,
    onRevealComplete: collectionsHeaderDone,
  } = useScrollReveal<HTMLDivElement>({
    sectionId: 'gallery-page-collections-header',
    triggerLineRatio: 0.85,
  });

  const filteredPhotos = useMemo(
    () => activeCategory === 'all' ? galleryExplorerItems : galleryExplorerItems.filter(item => item.collectionId === activeCategory),
    [activeCategory]
  );

  const allPlaceholders =
    filteredPhotos.length === 0 ||
    filteredPhotos.every((photo) => photo.isPlaceholder);
  const frameUnit =
    allPlaceholders
      ? filteredPhotos.length === 1
        ? 'RESERVED FRAME'
        : 'RESERVED FRAMES'
      : filteredPhotos.length === 1
        ? 'FRAME'
        : 'FRAMES';
  const frameCountLabel = `[${String(filteredPhotos.length).padStart(2, '0')} ${frameUnit}]`;

  const handleCategoryChange = (nextCategory: string) => {
    setHasFiltered(true);
    setActiveCategory(nextCategory);
    setLightboxIndex(null);
  };

  const handleExploreCollection = (category: string) => {
    setHasFiltered(true);
    setActiveCategory(category);
    setLightboxIndex(null);
    document
      .getElementById('captured-moments')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <GalleryHeroSection />

      {/* Section 01: Interactive Photo Explorer */}
      <section
        id="captured-moments"
        aria-labelledby="explorer-heading"
        className="px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-20 border-t border-outline flex flex-col gap-gutter-xl"
      >
        <div
          ref={explorerHeaderRef}
          data-reveal={explorerHeaderPhase}
          data-reveal-group="gallery-page-explorer-header"
          onFocusCapture={explorerHeaderFocus}
        >
          <SectionHeader
            eyebrow="01 // CAPTURED MOMENTS"
            title="Every frame tells a story."
            headingId="explorer-heading"
            choreographed
            signalTrace
            onHeadlineAnimationEnd={
              explorerHeaderPhase === 'revealing'
                ? () => explorerHeaderDone()
                : undefined
            }
            rightSlot={
              <span
                id="photo-count"
                role="status"
                aria-live="polite"
                aria-atomic="true"
                className="font-mono text-mono-sm text-primary uppercase tabular-nums shrink-0"
              >
                {frameCountLabel}
              </span>
            }
          />
        </div>

        <FilterBar
          label="Photo albums"
          options={galleryFilterOptions}
          activeId={activeCategory}
          onSelect={handleCategoryChange}
        />

        {filteredPhotos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-stretch">
            {filteredPhotos.map((item, idx) => (
              <GalleryGridFrame
                key={item.id}
                item={item}
                index={idx}
                total={filteredPhotos.length}
                isAllView={activeCategory === 'all'}
                forceRevealed={hasFiltered}
                onOpenLightbox={setLightboxIndex}
              />
            ))}
          </div>
        ) : (
          <EmptyStatePanel
            eyebrow="GALLERY FILTER // NO FRAMES"
            message="No photographs are available under the selected category filter."
            icon={<Images className="w-6 h-6" aria-hidden="true" />}
            onReset={() => handleCategoryChange('all')}
          />
        )}
      </section>

      {/* Section 02: Curated Event Collections */}
      <section
        aria-labelledby="collections-heading"
        className="px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-20 border-t border-outline flex flex-col gap-gutter-xl"
      >
        <div
          ref={collectionsHeaderRef}
          data-reveal={collectionsHeaderPhase}
          data-reveal-group="gallery-page-collections-header"
          onFocusCapture={collectionsHeaderFocus}
        >
          <SectionHeader
            eyebrow="02 // THE COLLECTIONS"
            title="More than just memories."
            headingId="collections-heading"
            rightLabel="CURATED EVENT ALBUMS"
            choreographed
            signalTrace
            onHeadlineAnimationEnd={
              collectionsHeaderPhase === 'revealing'
                ? () => collectionsHeaderDone()
                : undefined
            }
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {galleryCollections.map((collection, idx) => (
            <GalleryCollectionCard
              key={collection.id}
              collection={collection}
              index={idx}
              onExplore={handleExploreCollection}
            />
          ))}
        </div>
      </section>

      {/* Section 03: Community Closing CTA */}
      <section
        aria-labelledby="gallery-cta-heading"
        className="px-page-margin-mobile sm:px-8 xl:px-page-margin pb-16 lg:pb-20"
      >
        <h2 id="gallery-cta-heading" className="sr-only">
          Join upcoming events and frames
        </h2>
        <PageClosingBanner
          eyebrow="IN THE NEXT FRAME"
          title="Be part of the next frame."
          description="The best moments are the ones we create together."
          secondaryCta={{ label: "Join Coder's Hub", to: '/join' }}
          primaryCta={{ label: 'Explore Events', to: '/events' }}
          choreographed
          bannerId="gallery-page-closing-banner"
        />
      </section>

      <GalleryLightbox
        items={filteredPhotos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={(idx) => setLightboxIndex(idx)}
      />
    </>
  );
}
