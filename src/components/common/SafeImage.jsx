import { useState } from 'react';
import { Fish } from 'lucide-react';

export default function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel = '',
  loading = 'lazy',
  ...props
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const failed = !src || failedSrc === src;

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel || 'Seafood product placeholder'}
        className={[
          'flex flex-col items-center justify-center gap-2 bg-mint text-ocean select-none p-4 text-center',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <Fish className="w-10 h-10 opacity-85" aria-hidden="true" />
        {(fallbackLabel || alt) && (
          <span className="text-xs font-semibold text-ocean-dark/80 line-clamp-1">
            {fallbackLabel || alt}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || ''}
      loading={loading}
      onError={() => setFailedSrc(src)}
      className={className}
      {...props}
    />
  );
}
