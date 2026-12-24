import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Award, X } from 'lucide-react';
import { MediaFrame } from '@/components/ui/MediaFrame';
import { useAccessibleDialog } from '@/hooks/useAccessibleDialog';
import type { AchievementItem } from '@/types/content';

interface AchievementDetailModalProps {
  achievement: AchievementItem | null;
  onClose: () => void;
}

export function AchievementDetailModal({
  achievement,
  onClose,
}: AchievementDetailModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useAccessibleDialog({
    isOpen: achievement !== null,
    onClose,
    containerRef: dialogRef,
    initialFocusRef: closeButtonRef,
  });

  if (!achievement) return null;

  return createPortal(
    <div
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="e7-modal-backdrop fixed inset-0 z-50 bg-surface/95 flex items-center justify-center p-gutter-md sm:p-gutter-xl overflow-y-auto"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="achievement-modal-title"
        tabIndex={-1}
        className="e7-modal-panel w-full max-w-2xl bg-surface-container-low border border-outline-strong rounded-sm overflow-hidden flex flex-col my-auto focus:outline-none"
      >
        <div className="px-gutter-lg sm:px-gutter-xl py-gutter-md border-b border-outline flex items-start sm:items-center justify-between gap-gutter-md">
          <div className="flex items-start sm:items-center gap-gutter-xs min-w-0 flex-1 pt-2.5 sm:pt-0">
            <Award className="w-4 h-4 text-primary shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <span className="font-mono text-mono-xs leading-snug text-primary uppercase text-pretty break-words">
              {achievement.award}
            </span>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close achievement details"
            onClick={onClose}
            className="w-11 h-11 shrink-0 inline-flex items-center justify-center bg-surface-container border border-outline-strong text-on-surface rounded-sm e7-press hover:border-primary hover:text-primary transition-[border-color,color,transform] duration-[180ms] ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md">
          <MediaFrame
            src={achievement.imageSrc}
            alt={achievement.title}
            aspect="video"
            placeholderLabel="CERTIFICATE / PHOTOGRAPH SLOT"
            placeholderSublabel="Record awaiting verified visual documentation"
            placeholderKind="image"
            cornerAccent="primary"
            className="border border-outline rounded-sm"
          />

          <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
            <span className="font-mono text-mono-xs text-cyan-rim uppercase">
              {achievement.category}
            </span>
            <span className="font-mono text-mono-xs text-on-surface-variant tabular-nums uppercase">
              {achievement.year ?? 'DATE PENDING'}
            </span>
          </div>

          <h3
            id="achievement-modal-title"
            className="type-headline-fluid text-on-surface"
          >
            {achievement.title}
          </h3>

          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            {achievement.summary}
          </p>

          <div className="pt-gutter-md border-t border-outline flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
                STUDENT / TEAM CREDITS
              </span>
              <span className="font-body text-body-md text-on-surface">
                {achievement.credits}
              </span>
            </div>

            {achievement.certificateUrl ? (
              <a
                href={achievement.certificateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-gutter-xs px-4 py-2 bg-surface-container border border-outline-strong text-primary hover:border-primary font-label text-label-md rounded-sm e7-press transition-[border-color,color,transform] duration-[180ms] ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span>Open Verified Certificate</span>
                <ArrowUpRight className="e7-arrow-ur w-4 h-4" aria-hidden="true" />
              </a>
            ) : (
              <span className="font-mono text-mono-xs text-on-surface-variant uppercase">
                VERIFIED BY CLUB ARCHIVE
              </span>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
