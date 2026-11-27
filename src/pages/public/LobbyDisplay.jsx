import { useCallback, useRef, useState } from 'react'
import { Link } from 'react-router'
import BoardPanggil from '../../components/ui/BoardPanggil.jsx'
import usePolling from '../../hooks/usePolling.js'
import { getQueues } from '../../services/queueService.js'
import { formatReadableToday, formatTimeShort, nowIso } from '../../utils/clock.js'

export default function LobbyDisplay() {
  const [queues, setQueues] = useState(() => getQueues())
  const [lastUpdatedIso, setLastUpdatedIso] = useState(() => nowIso())
  const [isDisconnected, setIsDisconnected] = useState(false)
  const [highlightIndex, setHighlightIndex] = useState(-1)
  const prevNumbersRef = useRef({})

  const refresh = useCallback(() => {
    try {
      const next = getQueues()
      if (!Array.isArray(next)) {
        setIsDisconnected(true)
        return
      }
      setQueues(next)
      setLastUpdatedIso(nowIso())
      setIsDisconnected(false)
    } catch {
      setIsDisconnected(true)
    }
  }, [])

  usePolling(refresh, 10000, true)

  const activeCalls = queues.filter(
    (q) => q.status === 'called' || q.status === 'serving'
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
    ? `Data terakhir ${timeLabel}, mencoba lagi`
    : `Diperbarui ${timeLabel}`

  return (
    <main className="lobby-display lobby-board-full">
      <Link className="skip-link" to="/">
        Kembali ke beranda
      </Link>
      <header className="lobby-header">
        <div>
          <span className="lobby-eyebrow">PAPAN PANGGIL LOBI · SMART CAMPUS</span>
          <h1>Status Panggilan Loket</h1>
        </div>
        <div className="lobby-timestamp-box" role="status" aria-live="polite">
          <span className={`live-dot${isDisconnected ? ' is-closed' : ''}`} aria-hidden="true" />
          <span className="tabular-nums">{statusTimestampText}</span>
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
