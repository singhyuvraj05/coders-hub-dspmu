import { useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { MediaFrame } from '@/components/ui/MediaFrame';
import { galleryCollections, galleryCategoryLabels } from '@/data/gallery';
import { useAccessibleDialog } from '@/hooks/useAccessibleDialog';
import type { GalleryItem } from '@/types/content';
import { stepLightboxIndex } from '@/utils/filters';

interface GalleryLightboxProps {
  items: GalleryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}

export function GalleryLightbox({
  items,
  activeIndex,
  onClose,
  onSelectIndex,
}: GalleryLightboxProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const hasValidFrame =
    activeIndex !== null &&
    items.length > 0 &&
    activeIndex >= 0 &&
    activeIndex < items.length;
  const activeItem = hasValidFrame ? items[activeIndex]! : null;
  const hasMultiple = items.length > 1;

  const handlePrev = useCallback(() => {
    if (activeIndex === null || !hasMultiple) return;
    const nextIdx = stepLightboxIndex(activeIndex, -1, items.length);
    if (nextIdx !== null) onSelectIndex(nextIdx);
  }, [activeIndex, hasMultiple, items.length, onSelectIndex]);

  const handleNext = useCallback(() => {
    if (activeIndex === null || !hasMultiple) return;
    const nextIdx = stepLightboxIndex(activeIndex, 1, items.length);
    if (nextIdx !== null) onSelectIndex(nextIdx);
  }, [activeIndex, hasMultiple, items.length, onSelectIndex]);

  useAccessibleDialog({
    isOpen: activeItem !== null,
    onClose,
    containerRef,
    initialFocusRef: closeButtonRef,
    onArrowLeft: handlePrev,
    onArrowRight: handleNext,
  });

  if (!activeItem || activeIndex === null) return null;

  const categoryLabel = galleryCollections.find(album => album.id === activeItem.collectionId)?.title ?? galleryCategoryLabels[activeItem.category];
  const counterLabel = `${activeIndex + 1} / ${items.length}`;

  return createPortal(
    <div
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="e7-modal-backdrop fixed inset-0 z-50 bg-surface flex flex-col justify-between p-gutter-md sm:p-gutter-xl overflow-y-auto"
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="gallery-lightbox-title"
        tabIndex={-1}
        className="e7-modal-panel w-full h-full max-w-6xl mx-auto flex flex-col justify-between gap-gutter-md focus:outline-none"
      >
        {/* Top Bar: Counter & Close */}
        <div className="flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <span
              id="gallery-lightbox-counter"
              aria-live="polite"
              aria-atomic="true"
              className="font-mono text-mono-sm text-primary tabular-nums"
            >
              <span className="sr-only">Photograph </span>
              {counterLabel}
            </span>
            <span className="hidden sm:inline font-mono text-mono-xs text-on-surface-variant uppercase">
              FILTERED COLLECTION VIEW
            </span>
          </div>

          <button
            ref={closeButtonRef}
            id="lightbox-close"
            type="button"
            aria-label="Close image viewer"
            onClick={onClose}
            className="w-11 h-11 inline-flex items-center justify-center bg-surface-container border border-outline-strong text-on-surface rounded-sm e7-press hover:border-primary hover:text-primary transition-[border-color,color,transform] duration-[180ms] ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Stage + Prev/Next Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-gutter-md sm:gap-gutter-xl my-auto">
          <button
            id="lightbox-prev"
            type="button"
            disabled={!hasMultiple}
            aria-label="Previous photograph"
            onClick={handlePrev}
            className="group hidden sm:inline-flex w-12 h-12 shrink-0 items-center justify-center bg-surface-container-low border border-outline-strong text-on-surface rounded-sm e7-press transition-[border-color,color,transform] duration-[180ms] ease-state-change hover:border-primary hover:text-primary disabled:opacity-40 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ChevronLeft className="e7-arrow-l w-6 h-6" aria-hidden="true" />
          </button>

          <div className="w-full sm:flex-1 max-w-4xl">
            <MediaFrame
              src={activeItem.imageSrc}
              alt={activeItem.caption}
              aspect="16/10" fit="contain"
              placeholderLabel="FULLSCREEN PHOTOGRAPH VIEWER"
              placeholderSublabel={
                hasMultiple
                  ? 'Navigate frames with Left / Right arrow keys or controls'
                  : 'Single frame in active filter'
              }
              placeholderKind="camera"
              cornerAccent="primary"
              allCorners
              className="border border-outline-strong rounded-sm"
            />
          </div>

          <button
            id="lightbox-next"
            type="button"
            disabled={!hasMultiple}
            aria-label="Next photograph"
            onClick={handleNext}
            className="group hidden sm:inline-flex w-12 h-12 shrink-0 items-center justify-center bg-surface-container-low border border-outline-strong text-on-surface rounded-sm e7-press transition-[border-color,color,transform] duration-[180ms] ease-state-change hover:border-primary hover:text-primary disabled:opacity-40 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ChevronRight className="e7-arrow-r w-6 h-6" aria-hidden="true" />
          </button>

          {/* Compact Mobile Prev/Next Strip */}
          <div className="flex sm:hidden items-center justify-between w-full gap-gutter-md">
            <button
              type="button"
              disabled={!hasMultiple}
              aria-label="Previous photograph"
              onClick={handlePrev}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-gutter-xs bg-surface-container-low border border-outline-strong text-on-surface font-mono text-mono-xs uppercase rounded-sm e7-press hover:border-primary disabled:opacity-40 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              disabled={!hasMultiple}
              aria-label="Next photograph"
              onClick={handleNext}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-gutter-xs bg-surface-container-low border border-outline-strong text-on-surface font-mono text-mono-xs uppercase rounded-sm e7-press hover:border-primary disabled:opacity-40 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Footer Metadata */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm border-t border-outline pt-gutter-md">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <h3
              id="gallery-lightbox-title"
              className="font-display text-title-md text-on-surface text-pretty"
            >
              {activeItem.caption}
            </h3>
            <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
              {categoryLabel}{activeItem.dateLabel && ' · ' + activeItem.dateLabel}
            </span>
          </div>

          <span className="font-mono text-mono-xs text-on-surface-variant uppercase shrink-0">
            ESC TO CLOSE
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}
