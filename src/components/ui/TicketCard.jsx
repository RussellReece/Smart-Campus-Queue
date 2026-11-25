import StatusBadge from './StatusBadge.jsx'

export default function TicketCard({
  displayNumber,
  ticketCode,
  serviceId,
  serviceName,
  location,
  status,
  loket,
  waitingAhead,
  dateLabel = 'Hari ini',
  children,
}) {
  const isTu =
    serviceId === 'tu' || String(displayNumber || '').startsWith('T-')

  return (
    <article className={`ticket-card${isTu ? ' is-tu' : ''}`} aria-live="polite">
      <div className="ticket-head">
        <span>{serviceName}</span>
        <span>{dateLabel}</span>
      </div>

      <div className="ticket-number-wrap">
        <div className="ticket-card-number">{displayNumber}</div>
        <StatusBadge status={status} />
      </div>

      <div className="ticket-divider" />

      <div className="ticket-body">
        <div>
          <span className="eyebrow">KODE LACAK</span>
          <div className="ticket-code-val">{ticketCode}</div>
        </div>
        <div>
          <strong>{loket ? loket : `${waitingAhead ?? 0} orang di depan`}</strong>
          {location && (
            <span style={{ display: 'block', color: 'var(--color-ink-muted)' }}>
              {location}
            </span>
          )}
        </div>
        {children}
      </div>
    </article>
  )
}
