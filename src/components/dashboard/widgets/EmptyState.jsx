import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function EmptyState({ title, description, actionLabel, actionHref, icon }) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-gutter-xl">
      <div className="h-16 w-16 rounded-full bg-surface-container-low flex items-center justify-center mb-gutter-md">
        {icon ? <icon className="h-6 w-6 text-on-surface-variant" aria-hidden="true" /> : <ArrowRight className="h-6 w-6 text-on-surface-variant" aria-hidden="true" />}
      </div>
      <h2 className="font-headline text-headline-sm text-on-surface mb-gutter-sm">{title}</h2>
      <p className="font-body text-body-md text-on-surface-variant max-w-md">{description}</p>
      {actionLabel && actionHref && (
        <Link to={actionHref} className="mt-gutter-md inline-flex items-center justify-center gap-gutter-sm rounded-full bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary shadow-sm transition-colors hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>{actionLabel}</span>
        </Link>
      )}
    </div>
  );
}