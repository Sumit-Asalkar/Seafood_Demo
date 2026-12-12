import { forwardRef, useId } from 'react';
import { AlertCircle } from 'lucide-react';

const Input = forwardRef(function Input(
  {
    label,
    id: providedId,
    error,
    hint,
    required = false,
    multiline = false,
    rows = 3,
    className = '',
    containerClassName = '',
    ...props
  },
  ref
) {
  const autoId = useId();
  const id = providedId || autoId;
  const hintId = hint ? `${id}-hint` : null;
  const errorId = error ? `${id}-error` : null;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const baseClasses = [
    'w-full rounded-xl border bg-surface px-3.5 py-2.5 text-base sm:text-sm text-ink placeholder:text-muted/75 transition-colors',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:border-ocean',
    multiline ? 'min-h-[96px] resize-y' : 'min-h-[44px]',
    error
      ? 'border-danger bg-danger-bg/40 focus-visible:ring-danger focus-visible:border-danger'
      : 'border-border hover:border-ocean/50',
    'disabled:bg-page disabled:text-muted disabled:cursor-not-allowed',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={['flex flex-col gap-1.5', containerClassName].filter(Boolean).join(' ')}>
      {label && (
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
          {required && (
            <span className="text-danger ml-0.5" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {hint && (
        <span id={hintId} className="text-xs text-muted">
          {hint}
        </span>
      )}
      {multiline ? (
        <textarea
          ref={ref}
          id={id}
          rows={rows}
          required={required}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={baseClasses}
          {...props}
        />
      ) : (
        <input
          ref={ref}
          id={id}
          required={required}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={baseClasses}
          {...props}
        />
      )}
      {error && (
        <p id={errorId} className="flex items-center gap-1.5 text-xs font-medium text-danger mt-0.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
});

export default Input;
