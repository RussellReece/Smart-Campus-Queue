import StatusBadge from './StatusBadge.jsx'

export default function Timeline({ items = [], progressRatio = null }) {
  return (
    <div>
      {progressRatio !== null && (
        <div className="timeline-bar" aria-label="Posisi antrean">
          <div
            className="timeline-bar-fill"
            style={{ transform: `scaleX(${Math.max(0.05, Math.min(1, progressRatio))})` }}
          />
        </div>
      )}
      <ul className="timeline">
        {items.map((item, idx) => {
          const stateClass = item.active
            ? ' is-active'
            : item.done
              ? ' is-done'
              : ''
          return (
            <li key={`${item.status}-${idx}`} className={`timeline-item${stateClass}`}>
              <StatusBadge status={item.status} pulse={Boolean(item.active)} />
              <div>
                {item.note && <div style={{ fontSize: 'var(--text-label)' }}>{item.note}</div>}
                {item.time && (
                  <span style={{ fontSize: 'var(--text-meta)', color: 'var(--color-ink-muted)' }}>
                    {item.time}
                  </span>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
