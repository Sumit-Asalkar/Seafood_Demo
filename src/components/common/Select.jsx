import { forwardRef, useId } from 'react';
import { AlertCircle, ChevronDown } from 'lucide-react';

const Select = forwardRef(function Select(
  {
    label,
    id: providedId,
    options = [],
    error,
    hint,
    required = false,
    placeholder,
    className = '',
    containerClassName = '',
    children,
    ...props
  },
  ref
) {
  const autoId = useId();
  const id = providedId || autoId;
  const hintId = hint ? `${id}-hint` : null;
  const errorId = error ? `${id}-error` : null;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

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
      <div className="relative">
        <select
          ref={ref}
          id={id}
          required={required}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={[
            'w-full min-h-[44px] appearance-none rounded-xl border bg-surface pl-3.5 pr-10 py-2.5 text-base sm:text-sm text-ink transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:border-ocean',
            error
              ? 'border-danger bg-danger-bg/40 focus-visible:ring-danger focus-visible:border-danger'
              : 'border-border hover:border-ocean/50',
            'disabled:bg-page disabled:text-muted disabled:cursor-not-allowed',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {children ||
            options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
        </select>
        <ChevronDown
          className="w-4 h-4 text-muted pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
      </div>
      {error && (
        <p id={errorId} className="flex items-center gap-1.5 text-xs font-medium text-danger mt-0.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
});

export default Select;
