import { useCallback, useState } from 'react'
import { RefreshCw, Search } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import TicketCard from '../../components/ui/TicketCard.jsx'
import usePolling from '../../hooks/usePolling.js'
import {
  getLastTrackCode,
  getQueueStatus,
  setLastTrackCode,
} from '../../services/queueService.js'

export default function TrackQueue() {
  const { code: urlCode } = useParams()
  const navigate = useNavigate()

  const normalizedUrlCode = (urlCode || '').trim().toUpperCase()
  const [inputCode, setInputCode] = useState(
    () => normalizedUrlCode || getLastTrackCode()
  )
  const [activeCode, setActiveCode] = useState(
    () => normalizedUrlCode || getLastTrackCode()
  )
  const [tick, setTick] = useState(0)

  const currentCode = normalizedUrlCode || activeCode
  const statusRes = currentCode ? getQueueStatus(currentCode) : null
  const ticket = statusRes?.ok ? statusRes.data : null
  const isRateLimited = statusRes && !statusRes.ok && statusRes.status === 429
  const errorMessage = statusRes && !statusRes.ok ? statusRes.message : ''

  const refreshTicket = useCallback(() => {
    setTick((n) => n + 1)
  }, [])

  usePolling(refreshTicket, 10000, Boolean(currentCode))

  function handleSearch(e) {
    e.preventDefault()
    const clean = inputCode.trim().toUpperCase()
    if (!clean) return
    setActiveCode(clean)
    setLastTrackCode(clean)
    navigate(`/track/${clean}`, { replace: true })
  }

  return (
    <main className="public-page section-shell" data-poll-tick={tick}>
      <PageHeader
        eyebrow="PELACAKAN ANTREAN"
        title="Pantau status antrean."
        description="Masukkan 8 karakter kode tracking acak Anda (bukan nomor panggil loket). Diperbarui otomatis setiap 10 detik."
      />

      <form className="track-search" onSubmit={handleSearch}>
        <label>
          <Search size={18} />
          <input
            type="text"
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value.toUpperCase())}
            placeholder="Masukkan kode tracking 8 karakter (contoh: R4T8N1Q6)"
            aria-label="Kode tracking antrean"
            maxLength={12}
          />
        </label>
        <Button type="submit" variant="primary">
          Lacak Antrean
        </Button>
      </form>

      {isRateLimited ? (
        <div className="inline-error track-result" role="alert">
          Terlalu banyak permintaan. Coba lagi beberapa saat.
        </div>
      ) : currentCode && !ticket ? (
        <Card className="track-result">
          <EmptyState
            title="Kode tracking tidak ditemukan"
            description={
              errorMessage ||
              `Tidak ada antrean dengan kode "${currentCode}". Pastikan kode 8 karakter yang Anda masukkan sudah benar.`
            }
          />
        </Card>
      ) : ticket ? (
        <div className="track-result">
          <TicketCard
            displayNumber={ticket.display_number}
            ticketCode={ticket.ticket_code}
            serviceName={ticket.service_name}
            location={ticket.location}
            status={ticket.status}
            loket={ticket.counter_name}
            waitingAhead={ticket.waiting_ahead}
          >
            <div className="track-hint">
              <span className="hint-icon">
                <RefreshCw size={11} />
              </span>
              <span>
                Diperbarui otomatis setiap 10 detik saat tab aktif. Data pribadi tidak ditampilkan
                demi privasi.
              </span>
            </div>
          </TicketCard>
        </div>
      ) : null}
    </main>
  )
}
