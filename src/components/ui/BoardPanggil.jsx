import StatusBadge from './StatusBadge.jsx'

export default function BoardPanggil({
  items = [],
  dateLabel = 'Layar Lobi',
  highlightIndex = -1,
}) {
  return (
    <div className="board-panggil" role="region" aria-label="Papan panggil lobi">
      <div className="board-panggil-head">
        <span>Sedang dipanggil</span>
        <span>{dateLabel}</span>
      </div>
      <div aria-live="polite">
        {items.map((item, idx) => (
          <div className="board-row" key={item.id || `${item.loket}-${idx}`}>
            <div className="board-loket">
              {item.loket}
              {item.service && <small>{item.service}</small>}
            </div>
            <span className="flap num">
              {String(item.number || '')
                .split('')
                .map((char, cIdx) => (
                  <span
                    key={`${item.number}-${cIdx}`}
                    className={highlightIndex === idx ? 'flap-animate' : undefined}
                  >
                    {char}
                  </span>
                ))}
            </span>
            <StatusBadge status={item.status} pulse />
          </div>
        ))}
      </div>
    </div>
  )
}
