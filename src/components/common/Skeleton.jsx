export default function Skeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={['animate-pulse rounded-xl bg-mint', className].filter(Boolean).join(' ')}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-surface border border-border rounded-card-lg p-4 space-y-3 shadow-soft">
      <Skeleton className="h-44 w-full rounded-xl" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-3.5 w-full" />
      <div className="flex items-center justify-between pt-2">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-11 w-28 rounded-xl" />
      </div>
    </div>
  );
}

export function TableRowSkeleton({ cols = 6 }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, idx) => (
        <td key={idx} className="px-4 py-3">
          <Skeleton className="h-4 w-full" />
        </td>
      ))}
    </tr>
  );
}
