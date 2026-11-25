export default function Select({
  label,
  hint,
  error,
  id,
  options = [],
  children,
  className = '',
  ...props
}) {
  return (
    <label className={`field-label ${className}`.trim()} htmlFor={id}>
      {label && <span>{label}</span>}
      <select id={id} aria-invalid={Boolean(error) || undefined} {...props}>
        {children ||
          options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
      </select>
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error" role="alert">{error}</span>}
    </label>
  )
}
