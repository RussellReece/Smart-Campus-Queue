import { Check, Clock3, Copy, Info, MapPin, Share2, UsersRound } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { LoketIllustration } from '../../assets/illustrations/Illustrations.jsx'
import Button from '../../components/ui/Button.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Field from '../../components/ui/Field.jsx'
import LoadingState from '../../components/ui/LoadingState.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Stepper from '../../components/ui/Stepper.jsx'
import TicketCard from '../../components/ui/TicketCard.jsx'
import Toast from '../../components/ui/Toast.jsx'
import { filterPublicServices } from '../../constants/publicServices.js'
import { createQueueTicket, getActiveServices } from '../../services/queueService.js'
import { formatTimeShort } from '../../utils/clock.js'

function createIdempotencyKey() {
  return `idem-${Math.random().toString(36).slice(2, 10)}`
}

export default function TakeQueue() {
  const { pathname } = useLocation()
  const [searchParams] = useSearchParams()
  const queryService = (searchParams.get('service') || '').trim().toLowerCase()
  const letterRef = searchParams.get('ref') || ''

  const [servicesState, setServicesState] = useState(() => {
    const res = getActiveServices()
    return {
      loading: false,
      error: res.ok ? '' : res.message || 'Gagal memuat daftar layanan.',
      items: res.ok ? filterPublicServices(res.data || []) : [],
    }
  })

  const services = servicesState.items
  const routeService = pathname.endsWith('/pmb') ? 'pmb' : pathname.endsWith('/tu') ? 'tu' : ''
  const requestedService = queryService || routeService
  const isKnownPublicService =
    !requestedService || services.some((s) => s.id === requestedService)
  const unknownServiceMessage =
    requestedService && !isKnownPublicService
      ? `Layanan "${requestedService}" tidak tersedia untuk antrean publik tanpa login. Pilih Informasi PMB atau Tata Usaha.`
      : ''
  const defaultOpenService = services.find((s) => s.open)?.id || ''
  const initialService = isKnownPublicService ? requestedService : defaultOpenService

  const [serviceId, setServiceId] = useState(initialService)
  const [guestName, setGuestName] = useState('')
  const [contact, setContact] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [ticket, setTicket] = useState(null)
  const [toastMsg, setToastMsg] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const idempotencyKeyRef = useRef(createIdempotencyKey())

  const selectedService = services.find((s) => s.id === serviceId) || null
  const currentStep = ticket ? 2 : serviceId ? 1 : 0

  function reloadServices() {
    setServicesState((s) => ({ ...s, loading: true, error: '' }))
    const res = getActiveServices()
    setServicesState({
      loading: false,
      error: res.ok ? '' : res.message || 'Gagal memuat daftar layanan.',
      items: res.ok ? filterPublicServices(res.data || []) : [],
    })
  }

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
    setToastMsg('Antrean diambil')
    idempotencyKeyRef.current = createIdempotencyKey()
  }

  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  async function handleCopyTrackLink() {
    if (!ticket?.ticket_code) return
    const url = `${window.location.origin}/track/${ticket.ticket_code}`
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(url)
        setToastMsg('Tautan pelacakan disalin')
        return
      }
      const textarea = document.createElement('textarea')
      textarea.value = url
      textarea.setAttribute('readonly', '')
      textarea.className = 'sr-only'
      document.body.appendChild(textarea)
      textarea.select()
      const copied = document.execCommand('copy')
      document.body.removeChild(textarea)
      setToastMsg(
        copied
          ? 'Tautan pelacakan disalin'
          : `Salin manual tautan: ${url}`,
      )
    } catch {
      setToastMsg(`Gagal menyalin otomatis. Salin kode lacak: ${ticket.ticket_code}`)
    }
  }

  async function handleShareTrackLink() {
    if (!ticket?.ticket_code || !canShare) return
    const url = `${window.location.origin}/track/${ticket.ticket_code}`
    try {
      await navigator.share({
        title: `Tiket Antrean ${ticket.display_number} — Smart Campus`,
        text: `Pantau status antrean ${ticket.display_number} (${ticket.service_name}) dengan kode lacak ${ticket.ticket_code}.`,
        url,
      })
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setToastMsg('Gagal membagikan tautan. Gunakan tombol Salin tautan pelacakan.')
      }
    }
  }

  const nameError = fieldErrors.guest_name ? fieldErrors.guest_name[0] : ''
  const contactError = fieldErrors.contact ? fieldErrors.contact[0] : ''

  return (
    <main className="public-page section-shell">
      <PageHeader
        eyebrow="LAYANAN KAMPUS"
        title="Ambil nomor antrean."
        description="Pilih layanan yang dibutuhkan, isi nama Anda, dan simpan kode lacak 8 karakter."
      />

      <Stepper steps={['Layanan', 'Data', 'Tiket']} current={currentStep} />

      {servicesState.loading ? (
        <div className="card-panel queue-form">
          <LoadingState lines={4} />
        </div>
      ) : servicesState.error ? (
        <div className="card-panel queue-form">
          <ErrorState
            illustration={<LoketIllustration />}
            title="Gagal memuat layanan antrean"
            description={servicesState.error}
            onRetry={reloadServices}
          />
        </div>
      ) : services.length === 0 ? (
        <div className="card-panel queue-form">
          <EmptyState
            illustration={<LoketIllustration />}
            title="Belum ada layanan tersedia"
            description="Saat ini tidak ada layanan antrean yang dapat dipilih."
          />
        </div>
      ) : ticket ? (
        <section className="ticket-result-wrap">
          <TicketCard
            displayNumber={ticket.display_number}
            ticketCode={ticket.ticket_code}
            serviceId={ticket.service_id}
            serviceName={ticket.service_name}
            location={ticket.location}
            status={ticket.status}
            loket={ticket.counter_name}
            waitingAhead={0}
          >
            <div className="ticket-meta-note">
              <div>Waktu dibuat: {formatTimeShort(ticket.created_at)} WIB</div>
              {ticket.letter_ref && (
                <div>
                  Referensi surat: <strong>{ticket.letter_ref}</strong>
                </div>
              )}
              <p>
                Simpan kode lacak <strong>{ticket.ticket_code}</strong> (terpisah dari nomor
                antrean <strong>{ticket.display_number}</strong>) dan pantau giliran Anda melalui
                tautan di bawah. Datang ke loket saat status berubah menjadi Dipanggil.
              </p>
            </div>
            <div className="ticket-actions-row">
              <Link className="button button-primary" to={`/track/${ticket.ticket_code}`}>
                Pantau Antrean
              </Link>
              <Button variant="outline" onClick={handleCopyTrackLink}>
                <Copy size={15} /> Salin tautan pelacakan
              </Button>
              {canShare && (
                <Button variant="outline" onClick={handleShareTrackLink}>
                  <Share2 size={15} /> Bagikan
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() => {
                  setTicket(null)
                  setToastMsg('')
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
          {unknownServiceMessage && (
            <div className="inline-error" role="status">
              <Info size={16} /> {unknownServiceMessage}
            </div>
          )}
          {letterRef && (
            <div className="inline-success" role="status">
              <Check size={16} /> Keterangan referensi surat (hanya informasi):{' '}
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
                  role="radio"
                  aria-checked={selected}
                  disabled={!service.open}
                  className={`queue-service-option${selected ? ' selected' : ''}${
                    !service.open ? ' disabled' : ''
                  }`}
                  onClick={() => setServiceId(service.id)}
                >
                  <span className="radio-dot" aria-hidden="true">
                    {selected && <i />}
                  </span>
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
            <div className="summary-note service-req-banner">
              <Info size={15} />
              <div>
                <strong>Persyaratan {selectedService.name}:</strong>{' '}
                {selectedService.requirements}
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
            <Field
              id="queue-guest-name"
              label="Nama Lengkap *"
              hint="Isi nama sesuai KTP atau Kartu Tanda Mahasiswa."
              error={nameError}
            >
              <input
                id="queue-guest-name"
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Contoh: Andi Pratama"
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError ? 'queue-guest-name-error' : 'queue-guest-name-hint'}
                required
              />
            </Field>

            <Field
              id="queue-guest-contact"
              label="HP atau Email (Opsional)"
              hint="Kosongkan bila tidak ingin menyertakan kontak, atau isi minimal 5 karakter."
              error={contactError}
            >
              <input
                id="queue-guest-contact"
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Contoh: 08123456789 atau nama@kampus.ac.id"
                aria-invalid={Boolean(contactError)}
                aria-describedby={
                  contactError ? 'queue-guest-contact-error' : 'queue-guest-contact-hint'
                }
              />
            </Field>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="form-submit-row">
            <span>Nomor antrean & kode lacak 8 karakter dibuat otomatis.</span>
            <Button type="submit" variant="primary" loading={isSubmitting} disabled={isSubmitting}>
              Ambil antrean
            </Button>
          </div>
        </form>
      )}

      <Toast message={toastMsg} onClose={() => setToastMsg('')} />
    </main>
  )
}
