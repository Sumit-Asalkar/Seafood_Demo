import { PackageOpen } from 'lucide-react';
import Button from './Button';

export default function EmptyState({
  icon: Icon = PackageOpen,
  title = 'Nothing here yet',
  description = 'Try adjusting your filters or check back shortly.',
  actionLabel,
  onAction,
  className = '',
}) {
  return (
    <div
      className={[
        'flex flex-col items-center justify-center text-center rounded-card-lg border border-dashed border-border bg-surface/80 px-6 py-12',
        className,
      ].join(' ')}
    >
      <div className="w-14 h-14 rounded-2xl bg-mint text-ocean flex items-center justify-center mb-4">
        <Icon className="w-7 h-7" aria-hidden="true" />
      </div>
      <h2 className="text-base font-bold text-ink">{title}</h2>
      <p className="text-sm text-muted max-w-md mt-1.5">{description}</p>
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant="secondary" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
