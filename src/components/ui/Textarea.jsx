export default function Textarea({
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
      <textarea id={id} aria-invalid={Boolean(error) || undefined} {...props} />
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error" role="alert">{error}</span>}
    </label>
  )
}
