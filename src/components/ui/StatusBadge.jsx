import { getStatusMeta } from '../../constants/status.js'

function StatusIcon({ icon, pulse }) {
  const cls = pulse && icon === 'called' ? 'status-pulse' : undefined

  if (icon === 'waiting') {
    return (
      <svg viewBox="0 0 14 14" aria-hidden="true">
        <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    )
  }
  if (icon === 'called') {
    return (
      <svg viewBox="0 0 14 14" className={cls} aria-hidden="true">
        <circle cx="7" cy="7" r="5" fill="currentColor" />
      </svg>
    )
  }
  if (icon === 'serving') {
    return (
      <svg viewBox="0 0 14 14" aria-hidden="true">
        <circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="7" cy="7" r="2.5" fill="currentColor" />
      </svg>
    )
  }
  if (icon === 'completed') {
    return (
      <svg viewBox="0 0 14 14" aria-hidden="true">
        <path d="M2.5 7.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.2" />
      </svg>
    )
  }
  if (icon === 'skipped') {
    return (
      <svg viewBox="0 0 14 14" aria-hidden="true">
        <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M3.5 10.5l7-7" stroke="currentColor" strokeWidth="2" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 14 14" aria-hidden="true">
      <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  )
}

export default function StatusBadge({ status, children, pulse = true }) {
  const raw = status ?? children
  const meta = getStatusMeta(raw)

  return (
    <span className={`status-badge ${meta.variant}`}>
      <StatusIcon icon={meta.icon} pulse={pulse} />
      {meta.label}
    </span>
  )
}
