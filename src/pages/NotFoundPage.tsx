import { InnerPageShell } from '@/components/layout/InnerPageShell';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle("404 — Route Not Found | Coder's Hub DSPMU");

  return (
    <InnerPageShell
      eyebrow="STATUS // 404 NOT FOUND"
      title="Route not found."
      accentTitle="Return to the Hub."
      description="The requested address does not exist on this collective interface. Use the navigation bar or return to the homepage."
    />
  );
}
