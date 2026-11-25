import { useCallback, useState } from 'react'
import { Megaphone } from 'lucide-react'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import usePolling from '../../hooks/usePolling.js'
import { getQueues } from '../../services/queueService.js'

export default function LobbyDisplay() {
  const [queues, setQueues] = useState(() => getQueues())

  const refresh = useCallback(() => {
    setQueues(getQueues())
  }, [])

  usePolling(refresh, 10000, true)

  const activeCalls = queues.filter(
    (q) => q.status === 'called' || q.status === 'serving'
  )
  const currentCall = activeCalls[0] || null
  const nextFour = queues.filter((q) => q.status === 'waiting').slice(0, 4)

  return (
    <main className="lobby-display">
      <header className="lobby-header">
        <div>
          <span className="lobby-eyebrow">LAYAR INFORMASI LOBI</span>
          <h1>Smart Campus — Antrean Layanan</h1>
        </div>
        <span className="hero-pill">
          <span /> LIVE DISPLAY
        </span>
      </header>

      <section className="lobby-grid" aria-live="polite">
        <div className="lobby-current-card">
          <div className="lobby-current-label">
            <Megaphone size={20} /> SEDANG DIPANGGIL
          </div>
          {currentCall ? (
            <>
              <div className="lobby-current-number tabular-nums">
                {currentCall.display_number}
              </div>
              <div className="lobby-current-counter">
                {currentCall.counter_name || 'Loket 1'}
              </div>
              <div className="lobby-current-service">
                {currentCall.service_name}
              </div>
              <div>
                <StatusBadge status={currentCall.status} />
              </div>
            </>
          ) : (
            <div className="lobby-empty">
              Belum ada antrean yang dipanggil
            </div>
          )}
        </div>

        <div className="lobby-next-panel">
          <h2>4 Antrean Berikutnya</h2>
          {nextFour.length === 0 ? (
            <p className="lobby-next-empty">
              Tidak ada antrean menunggu saat ini.
            </p>
          ) : (
            <div className="lobby-next-list">
              {nextFour.map((item) => (
                <div className="lobby-next-item" key={item.id}>
                  <strong className="tabular-nums">{item.display_number}</strong>
                  <span>{item.service_name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
