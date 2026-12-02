import { useCallback, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { LoketIllustration } from '../../assets/illustrations/Illustrations.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Field from '../../components/ui/Field.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import TicketCard from '../../components/ui/TicketCard.jsx'
import Timeline from '../../components/ui/Timeline.jsx'
import usePolling from '../../hooks/usePolling.js'
import { API_MODE } from '../../services/api.js'
import {
  getLastTrackCode,
  getQueueStatus,
  setLastTrackCode,
} from '../../services/queueService.js'
import { formatTimeShort } from '../../utils/clock.js'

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

  const trimmedInput = inputCode.trim()
  const inlineCodeError =
    trimmedInput.length > 0 && trimmedInput.length < 8
      ? `Kode lacak 8 karakter, baru ${trimmedInput.length}. Periksa kode di tiket, bukan nomor seperti P-012.`
      : ''

  const refreshTicket = useCallback(() => {
    setTick((n) => n + 1)
  }, [])

  usePolling(refreshTicket, 10000, Boolean(currentCode))

  function handleSearch(e) {
    e.preventDefault()
    const clean = inputCode.trim().toUpperCase()
    if (!clean || clean.length < 8) return
    setActiveCode(clean)
    setLastTrackCode(clean)
    navigate(`/track/${clean}`, { replace: true })
  }

  const timelineItems = ticket
    ? (ticket.status_history || []).map((h, idx, arr) => ({
        status: h.status,
        note: h.note,
        time: formatTimeShort(h.at),
        active: idx === arr.length - 1 && ticket.status !== 'completed' && ticket.status !== 'cancelled',
        done: idx < arr.length - 1 || ticket.status === 'completed',
      }))
    : []

  const progressRatio = ticket
    ? ticket.status === 'completed' || ticket.status === 'serving'
      ? 1
      : ticket.status === 'called'
        ? 0.85
        : Math.max(0.15, 1 - Math.min(10, Number(ticket.waiting_ahead) || 0) / 12)
    : null

  return (
    <main className="public-page section-shell" data-poll-tick={tick}>
      <PageHeader
        eyebrow="PELACAKAN ANTREAN"
        title="Pantau status antrean."
        description="Masukkan 8 karakter kode lacak acak Anda (bukan nomor antrean seperti P-012). Diperbarui otomatis setiap 10 detik."
      />

      <form className="card-panel track-form-card" onSubmit={handleSearch} noValidate>
        <Field
          id="track-code-input"
          label="Kode lacak"
          hint="Kode ada di tiket Anda. Nomor antrean (P-012) bukan kode lacak."
          error={inlineCodeError}
        >
          <div className="track-input-row">
            <input
              id="track-code-input"
              type="text"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value.toUpperCase())}
              placeholder="8 karakter, mis. R4T8N1Q6"
              maxLength={8}
              autoComplete="off"
              aria-invalid={Boolean(inlineCodeError)}
              aria-describedby={
                inlineCodeError ? 'track-code-input-error' : 'track-code-input-hint'
              }
            />
            <Button type="submit" variant="primary" disabled={Boolean(inlineCodeError) || !trimmedInput}>
              Lacak tiket
            </Button>
          </div>
        </Field>
      </form>

      {isRateLimited ? (
        <div className="inline-error track-result" role="alert">
          Terlalu banyak permintaan. Coba lagi beberapa saat.
        </div>
      ) : currentCode && !ticket ? (
        <Card className="track-result">
          <ErrorState
            illustration={<LoketIllustration />}
            title="Kode lacak tidak ditemukan"
            description={
              errorMessage ||
              `Tidak ada antrean dengan kode "${currentCode}". Periksa kembali 8 karakter kode lacak di tiket Anda (bukan nomor antrean seperti P-012).`
            }
            onRetry={refreshTicket}
          />
          {API_MODE !== 'api' && (
            <div className="demo-storage-note" role="note">
              Mode demo: data tersimpan di browser ini; kode dari perangkat atau browser lain tidak
              akan ditemukan sampai Backend tersedia.
            </div>
          )}
        </Card>
      ) : ticket ? (
        <div className="track-result track-result-grid" aria-live="polite">
          <TicketCard
            displayNumber={ticket.display_number}
            ticketCode={ticket.ticket_code}
            serviceId={ticket.service_id}
            serviceName={ticket.service_name}
            location={ticket.location}
            status={ticket.status}
            loket={ticket.counter_name}
            waitingAhead={ticket.waiting_ahead}
          >
            {ticket.estimated_minutes !== null && ticket.estimated_minutes !== undefined && (
              <div className="track-estimate-row">
                <span>Estimasi tunggu:</span>{' '}
                <strong className="tabular-nums">±{ticket.estimated_minutes} menit</strong>
              </div>
            )}
            <div className="track-hint">
              <span className="hint-icon" aria-hidden="true">
                <RefreshCw size={11} />
              </span>
              <span>
                Diperbarui otomatis setiap 10 detik saat tab aktif. Data pribadi tidak ditampilkan.
              </span>
            </div>
          </TicketCard>

          <Card className="track-timeline-card">
            <span className="eyebrow">PROGRES ANTREAN</span>
            <h2>Riwayat Status Tiket</h2>
            <Timeline items={timelineItems} progressRatio={progressRatio} />
          </Card>
        </div>
      ) : (
        <Card className="track-result">
          <EmptyState
            illustration={<LoketIllustration />}
            title="Masukkan kode lacak 8 karakter"
            description="Ketik kode lacak dari tiket Anda pada kolom di atas, atau ambil nomor antrean baru."
            action={
              <Link className="button button-outline" to="/queue">
                Ambil antrean baru
              </Link>
            }
          />
        </Card>
      )}
    </main>
  )
}
