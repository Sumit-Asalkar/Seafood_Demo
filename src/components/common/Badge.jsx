const VARIANT_CLASSES = {
  ocean: 'bg-ocean-subtle text-ocean-dark border-ocean/20',
  mint: 'bg-mint text-ocean-dark border-border',
  coral: 'bg-coral-soft text-ink border-coral/50',
  success: 'bg-success-bg text-success border-success-border',
  warning: 'bg-warning-bg text-warning border-warning-border',
  danger: 'bg-danger-bg text-danger border-danger-border',
  neutral: 'bg-page text-muted border-border',
};

export default function Badge({
  children,
  variant = 'mint',
  size = 'sm',
  className = '',
}) {
  const sizeClass =
    size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]';

  return (
    <span
      className={[
        'inline-flex items-center gap-1 rounded-full border font-semibold whitespace-nowrap',
        sizeClass,
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.mint,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </span>
  );
}
