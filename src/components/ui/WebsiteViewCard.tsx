import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { WebsiteView } from '@/data/projects';
import { MediaFrame } from './MediaFrame';

export function WebsiteViewCard({ view }: { view: WebsiteView }) {
  return (
    <Link
      to={`/${view.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-sm border border-outline bg-surface-container-low transition-colors hover:border-primary focus-visible:ring-2 focus-visible:ring-primary"
    >
      <MediaFrame
        src={view.imageSrc}
        alt={view.alt}
        aspect="16/10"
        fit="contain"
        placeholderLabel={view.title}
        placeholderKind="screen"
        cornerAccent={view.id === 'team' ? 'cyan' : view.id === 'events' ? 'primary' : 'lime'}
        className="border-b border-outline"
      />
      <div className="flex flex-1 flex-col gap-gutter-sm p-gutter-lg">
        <h3 className="font-display text-title-md text-on-surface">{view.title}</h3>
        <p className="font-body text-body-md text-on-surface-variant text-pretty">{view.summary}</p>
        <span className="mt-auto inline-flex items-center gap-gutter-xs pt-gutter-sm font-label text-label-md text-primary">
          {view.action}
          <ArrowUpRight className="e7-arrow-ur h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
