export default function Card({
  children,
  hover = false,
  padding = 'md',
  className = '',
  as: Component = 'div',
  ...props
}) {
  const paddingClass =
    padding === 'none'
      ? ''
      : padding === 'sm'
      ? 'p-4'
      : padding === 'lg'
      ? 'p-6 sm:p-7'
      : 'p-5';

  return (
    <Component
      className={[
        'bg-surface border border-border rounded-card-lg shadow-soft',
        hover ? 'transition-all duration-200 hover:shadow-card hover:border-ocean/35 hover:-translate-y-0.5' : '',
        paddingClass,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </Component>
  );
}
