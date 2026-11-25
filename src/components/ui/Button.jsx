export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  const variants = {
    primary: 'button-primary',
    secondary: 'button-outline',
    teal: 'button-teal',
    call: 'button-call',
    outline: 'button-outline',
    ghost: 'button-ghost',
    danger: 'button-danger',
    dark: 'button-dark',
    'hero-secondary': 'button-hero-secondary',
  }

  const sizeClass = size === 'sm' ? 'button-sm' : ''
  const isDisabled = disabled || loading

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={`button ${variants[variant] || variants.primary} ${sizeClass} ${isDisabled ? 'is-disabled' : ''} ${className}`.trim()}
      {...props}
    >
      {loading && <span className="button-spinner" aria-hidden="true" />}
      {children}
    </button>
  )
}
