export default function Input({
  label,
  hint,
  error,
  id,
  className = '',
  ...props
}) {
  return (
    <label className={`field-label ${className}`.trim()} htmlFor={id}>
      {label && <span>{label}</span>}
      <input id={id} aria-invalid={Boolean(error) || undefined} {...props} />
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error" role="alert">{error}</span>}
    </label>
  )
}
