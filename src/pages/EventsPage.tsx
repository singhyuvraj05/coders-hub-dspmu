import { AtmosphericBackdrop } from '@/components/layout/AtmosphericBackdrop';
import {
  EventsExplorerSection,
  EventsHeroSection,
  FeaturedEventSpotlightSection,
  PastEventsArchiveSection,
} from '@/components/sections/events/EventsSections';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function EventsPage() {
  useDocumentTitle(
    "Events — Coder's Hub DSPMU",
    "Explore hackathons, CodeJams, coding competitions, workshops, and technical seminars hosted by Coder's Hub DSPMU."
  );

  return (
    <div className="relative w-full bg-surface overflow-hidden flex flex-col">
      <AtmosphericBackdrop route="events" />

      <div className="relative z-10 flex flex-col">
        <EventsHeroSection />
        <FeaturedEventSpotlightSection />
        <EventsExplorerSection />
        <PastEventsArchiveSection />
      </div>
    </div>
  );
}
