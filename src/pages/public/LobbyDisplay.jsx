import { ArrowLeft } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import BoardPanggil from '../../components/ui/BoardPanggil.jsx'
import usePolling from '../../hooks/usePolling.js'
import { getQueues } from '../../services/queueService.js'
import { formatReadableToday, formatTimeShort, nowIso } from '../../utils/clock.js'

export default function LobbyDisplay() {
  const [queues, setQueues] = useState(() => getQueues())
  const [lastUpdatedIso, setLastUpdatedIso] = useState(() => nowIso())
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine !== false,
  )
  const [hasReadError, setHasReadError] = useState(false)
  const [highlightIndex, setHighlightIndex] = useState(-1)
  const prevNumbersRef = useRef({})

  const refresh = useCallback(() => {
    try {
      const next = getQueues()
      if (!Array.isArray(next)) {
        setHasReadError(true)
        return
      }
      setQueues(next)
      setLastUpdatedIso(nowIso())
      setHasReadError(false)
    } catch {
      setHasReadError(true)
    }
  }, [])

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true)
      refresh()
    }
    const onOffline = () => setIsOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [refresh])

  usePolling(refresh, 10000, true)

  const isDisconnected = !isOnline || hasReadError
  const activeCalls = queues.filter(
    (q) => q.status === 'called' || q.status === 'serving',
  )
  const nextFour = queues.filter((q) => q.status === 'waiting').slice(0, 4)

  const boardItems = [
    ...activeCalls.map((q) => ({
      id: q.id,
      loket: q.counter_name || 'Loket 1',
      service: q.service_name,
      number: q.display_number,
      status: q.status,
    })),
    ...nextFour.map((q, idx) => ({
      id: q.id,
      loket: `Antrean Berikutnya #${idx + 1}`,
      service: q.service_name,
      number: q.display_number,
      status: q.status,
    })),
  ]

  let changedIdx = highlightIndex
  boardItems.forEach((item, idx) => {
    const prev = prevNumbersRef.current[item.loket]
    if (prev && prev !== item.number) {
      changedIdx = idx
    }
    prevNumbersRef.current[item.loket] = item.number
  })
  if (changedIdx !== highlightIndex) {
    setHighlightIndex(changedIdx)
  }

  const timeLabel = formatTimeShort(lastUpdatedIso)
  const statusTimestampText = isDisconnected
    ? `Terputus · Data terakhir ${timeLabel}, mencoba lagi`
    : `Terhubung · Diperbarui ${timeLabel}`

  return (
    <main className="lobby-display lobby-board-full">
      <header className="lobby-header">
        <div>
          <span className="lobby-eyebrow">PAPAN PANGGIL LOBI · SMART CAMPUS</span>
          <h1>Status Panggilan Loket</h1>
        </div>
        <div className="lobby-header-actions">
          <div className="lobby-timestamp-box" role="status" aria-live="polite">
            <span className={`live-dot${isDisconnected ? ' is-closed' : ''}`} aria-hidden="true" />
            <span className="tabular-nums">{statusTimestampText}</span>
          </div>
          <Link className="button lobby-back-link" to="/">
            <ArrowLeft size={16} aria-hidden="true" /> Kembali ke beranda
          </Link>
        </div>
      </header>

      {boardItems.length === 0 ? (
        <section className="board-panggil lobby-empty-board" aria-live="polite">
          <p className="lobby-empty-text">Belum ada nomor dipanggil.</p>
        </section>
      ) : (
        <BoardPanggil
          items={boardItems}
          dateLabel={`${formatReadableToday()} · ${statusTimestampText}`}
          highlightIndex={highlightIndex}
        />
      )}
    </main>
  )
}
