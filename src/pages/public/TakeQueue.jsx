import { Check, Clock3, Info, MapPin, UsersRound } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import Button from '../../components/ui/Button.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import TicketCard from '../../components/ui/TicketCard.jsx'
import { createQueueTicket, getActiveServices } from '../../services/queueService.js'
import { formatTimeShort } from '../../utils/clock.js'

function createIdempotencyKey() {
  return `idem-${Math.random().toString(36).slice(2, 10)}`
}

export default function TakeQueue() {
  const { pathname } = useLocation()
  const [searchParams] = useSearchParams()
  const queryService = searchParams.get('service') || ''
  const letterRef = searchParams.get('ref') || ''
  const initialService =
    queryService ||
    (pathname.endsWith('/pmb') ? 'pmb' : pathname.endsWith('/tu') ? 'tu' : '')

  const [services] = useState(() => {
    const res = getActiveServices()
    return res.ok ? res.data : []
  })
  const [serviceId, setServiceId] = useState(initialService)
  const [guestName, setGuestName] = useState('')
  const [contact, setContact] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [ticket, setTicket] = useState(null)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const idempotencyKeyRef = useRef(createIdempotencyKey())

  const selectedService = services.find((s) => s.id === serviceId) || null

  function joinQueue(event) {
    event.preventDefault()
    if (isSubmitting) return

    setError('')
    setFieldErrors({})
    setIsSubmitting(true)
    const res = createQueueTicket({
      serviceId,
      guestName,
      contact,
      letterRef,
      idempotencyKey: idempotencyKeyRef.current,
    })
    setIsSubmitting(false)

    if (!res.ok) {
      if (res.status === 429) {
        setError('Terlalu banyak permintaan. Coba lagi beberapa saat.')
      } else {
        setError(res.message)
      }
      if (res.errors) setFieldErrors(res.errors)
      return
    }

    setTicket(res.data)
    idempotencyKeyRef.current = createIdempotencyKey()
  }

  return (
    <main className="public-page section-shell">
      <PageHeader
        eyebrow="LAYANAN KAMPUS"
        title="Ambil nomor antrean."
        description="Pilih layanan yang dibutuhkan dan simpan kode tracking Anda."
      />
      {ticket ? (
        <section className="ticket-result-wrap">
          <TicketCard
            displayNumber={ticket.display_number}
            ticketCode={ticket.ticket_code}
            serviceName={ticket.service_name}
            location={ticket.location}
            status={ticket.status}
            loket={ticket.counter_name}
            waitingAhead={0}
          >
            <div style={{ marginTop: 'var(--space-4)', fontSize: 'var(--text-meta)', color: 'var(--color-ink-muted)' }}>
              <div>Waktu dibuat: {formatTimeShort(ticket.created_at)} WIB</div>
              {ticket.letter_ref && <div>Referensi surat: <strong>{ticket.letter_ref}</strong></div>}
              <p style={{ margin: 'var(--space-2) 0 0' }}>
                Simpan kode tracking <strong>{ticket.ticket_code}</strong> dan pantau giliran Anda
                melalui tautan di bawah. Datang ke loket saat status berubah menjadi Dipanggil.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-4)', flexWrap: 'wrap' }}>
              <Link className="button button-primary" to={`/track/${ticket.ticket_code}`}>
                Pantau Antrean
              </Link>
              <Button
                variant="outline"
                onClick={() => {
                  setTicket(null)
                  setGuestName('')
                  setContact('')
                  setServiceId(initialService)
                  idempotencyKeyRef.current = createIdempotencyKey()
                }}
              >
                Ambil Antrean Lain
              </Button>
            </div>
          </TicketCard>
        </section>
      ) : (
        <form className="card-panel queue-form" onSubmit={joinQueue} noValidate>
          {letterRef && (
            <div className="inline-success" role="status">
              <Check size={16} /> Mengambil antrean Tata Usaha dengan referensi surat:{' '}
              <strong>{letterRef}</strong>
            </div>
          )}
          <div className="form-section-title">
            <span className="form-step">01</span>
            <div>
              <h2>Pilih Layanan</h2>
              <p>Pilih loket atau unit layanan yang ingin Anda kunjungi.</p>
            </div>
          </div>

          <div className="queue-service-options" role="radiogroup" aria-label="Pilih layanan">
            {services.map((service) => {
              const selected = serviceId === service.id
              return (
                <button
                  key={service.id}
                  type="button"
                  disabled={!service.open}
                  className={`queue-service-option${selected ? ' selected' : ''}${
                    !service.open ? ' disabled' : ''
                  }`}
                  onClick={() => setServiceId(service.id)}
                >
                  <span className="radio-dot">{selected && <i />}</span>
                  <span className="option-content">
                    <strong>{service.name}</strong>
                    <small>
                      <MapPin size={12} /> {service.location}
                      {service.hours ? ` · ${service.hours}` : ''}
                    </small>
                  </span>
                  {service.open ? (
                    <span className="option-wait">
                      <UsersRound size={13} /> {service.waiting} menunggu
                    </span>
                  ) : (
                    <span className="option-closed">
                      <Clock3 size={13} /> Tutup
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {selectedService && (
            <div
              className="summary-note"
              style={{ marginLeft: 'var(--step-indent)', marginBottom: 20, display: 'flex', gap: 8, alignItems: 'flex-start' }}
            >
              <Info size={15} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Persyaratan {selectedService.name}:</strong> {selectedService.requirements}
              </div>
            </div>
          )}

          <div className="form-section-title form-section-spaced">
            <span className="form-step">02</span>
            <div>
              <h2>Data Pengunjung</h2>
              <p>
                Nama wajib diisi; HP atau email bersifat opsional dan tidak ditampilkan di halaman
                tracking.
              </p>
            </div>
          </div>

          <div className="form-grid">
            <label className="field-label">
              <span>Nama Lengkap *</span>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Contoh: Andi Pratama"
                aria-invalid={Boolean(fieldErrors.guest_name)}
                required
              />
              {fieldErrors.guest_name && (
                <span className="field-error" role="alert">
                  {fieldErrors.guest_name[0]}
                </span>
              )}
            </label>
            <label className="field-label">
              <span>HP atau Email (Opsional)</span>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Contoh: 0812... atau nama@email.com"
                aria-invalid={Boolean(fieldErrors.contact)}
              />
              {fieldErrors.contact && (
                <span className="field-error" role="alert">
                  {fieldErrors.contact[0]}
                </span>
              )}
            </label>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="form-submit-row">
            <span>Nomor antrean & kode tracking dibuat otomatis.</span>
            <Button type="submit" variant="primary" loading={isSubmitting} disabled={isSubmitting}>
              Ambil Nomor Antrean
            </Button>
          </div>
        </form>
      )}
    </main>
  )
}
