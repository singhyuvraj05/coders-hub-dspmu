import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { LinkButton } from '@/components/ui/Button';

interface InnerPageShellProps {
  eyebrow: string;
  title: string;
  accentTitle?: string;
  description: string;
}

export function InnerPageShell({
  eyebrow,
  title,
  accentTitle,
  description,
}: InnerPageShellProps) {
  return (
    <section className="relative flex-1 w-full bg-surface overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 technical-blueprint-grid"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 core-ambient-rim"
      />

      <div className="relative z-10 px-page-margin-mobile sm:px-8 xl:px-page-margin py-16 lg:py-24 max-w-5xl">
        <div className="mb-gutter-lg flex items-center gap-gutter-sm">
          <span aria-hidden="true" className="w-2 h-2 bg-primary shrink-0" />
          <p className="font-mono text-mono-xs sm:text-mono-sm text-primary uppercase">
            {eyebrow}
          </p>
        </div>

        <h1 className="type-hero-display text-on-surface text-balance">
          <span className="block">{title}</span>
          {accentTitle ? (
            <span className="block text-primary">{accentTitle}</span>
          ) : null}
        </h1>

        <p className="mt-gutter-lg max-w-prose font-body text-body-md lg:text-body-lg text-on-surface-variant text-pretty">
          {description}
        </p>

        <div className="mt-gutter-xl flex flex-wrap items-center gap-gutter-md">
          <LinkButton to="/" variant="secondary" size="md">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </LinkButton>
          <LinkButton to="/join" variant="primary" size="md">
            <span>Join the Collective</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
