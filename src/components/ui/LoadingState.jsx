export default function LoadingState({
  title = 'Memuat data...',
  lines = 4,
}) {
  return (
    <div className="skeleton-stack" role="status" aria-live="polite" aria-label={title}>
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className="skeleton-line"
          style={{ width: idx === 0 ? '45%' : idx === lines - 1 ? '70%' : '100%' }}
        />
      ))}
    </div>
  )
}
