import { AtmosphericBackdrop } from '@/components/layout/AtmosphericBackdrop';
import { GalleryExperience } from '@/components/sections/gallery/GallerySections';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function GalleryPage() {
  useDocumentTitle(
    "Gallery — Coder's Hub DSPMU",
    "Browse photography frames, event collections, and campus engineering moments from Coder's Hub DSPMU."
  );

  return (
    <div className="relative w-full bg-surface overflow-hidden flex flex-col">
      <AtmosphericBackdrop route="gallery" />

      <div className="relative z-10 flex flex-col">
        <GalleryExperience />
      </div>
    </div>
  );
}
