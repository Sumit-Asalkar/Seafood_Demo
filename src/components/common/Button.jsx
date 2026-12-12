import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-ocean text-surface hover:bg-ocean-dark focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 border border-transparent shadow-sm',
  secondary:
    'bg-mint text-ocean-dark hover:bg-ocean-subtle focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 border border-border',
  outline:
    'bg-surface text-ink hover:bg-mint-soft focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 border border-border',
  ghost:
    'bg-transparent text-ink hover:bg-mint focus-visible:ring-2 focus-visible:ring-ocean border border-transparent',
  coral:
    'bg-coral text-ink hover:bg-coral/90 focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 border border-transparent shadow-sm font-semibold',
  danger:
    'bg-danger text-surface hover:bg-danger/90 focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 border border-transparent shadow-sm',
};

const SIZE_CLASSES = {
  sm: 'min-h-[44px] px-3.5 py-2 text-sm rounded-xl',
  md: 'min-h-[44px] px-4 py-2.5 text-sm rounded-xl',
  lg: 'min-h-[48px] px-6 py-3 text-base rounded-2xl',
};

export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon: LeftIcon = null,
  rightIcon: RightIcon = null,
  className = '',
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={[
        'inline-flex items-center justify-center gap-2 font-semibold transition-colors duration-150 select-none',
        'disabled:opacity-55 disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
      ) : LeftIcon ? (
        <LeftIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
      ) : null}
      <span>{children}</span>
      {!loading && RightIcon ? (
        <RightIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
      ) : null}
    </button>
  );
}
