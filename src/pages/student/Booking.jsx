import { useState } from 'react'
import { Check, Clock3 } from 'lucide-react'
import { KalenderIllustration } from '../../assets/illustrations/Illustrations.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Field from '../../components/ui/Field.jsx'
import LoadingState from '../../components/ui/LoadingState.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import SlotChip from '../../components/ui/SlotChip.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import TicketCard from '../../components/ui/TicketCard.jsx'
import { lecturers } from '../../mocks/lecturerData.js'
import { createAppointment } from '../../services/appointmentService.js'
import { getAvailableSlots, getLecturerAvailability } from '../../services/availabilityService.js'

const bookingLecturers = [
  { id: 'LEC-001', name: 'Dr. Budi Santoso', department: 'Informatika' },
  ...lecturers,
]

function loadConcreteSlots(lecId) {
  const avail = getLecturerAvailability(lecId)
  const fullSlots = Array.isArray(avail?.slots) ? avail.slots : []
  if (fullSlots.length > 0) return fullSlots
  return getAvailableSlots(lecId)
}

export default function Booking() {
  const [lecturerId, setLecturerId] = useState(bookingLecturers[0].id)
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [slots, setSlots] = useState(() => loadConcreteSlots(bookingLecturers[0].id))
  const [selectedSlotId, setSelectedSlotId] = useState(() => {
    const initial = loadConcreteSlots(bookingLecturers[0].id)
    const firstAvail = initial.find((s) => !s.status || s.status === 'available')
    return firstAvail?.id || ''
  })
  const [topic, setTopic] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [confirmed, setConfirmed] = useState(null)

  const selectedLecturer =
    bookingLecturers.find((l) => l.id === lecturerId) || bookingLecturers[0]
  const availableSlots = slots.filter((s) => !s.status || s.status === 'available')
  const selectedSlot =
    availableSlots.find((s) => s.id === selectedSlotId) || availableSlots[0] || null

  function handleSelectLecturer(nextId) {
    setLecturerId(nextId)
    setLoading(true)
    setLoadError('')
    try {
      const nextSlots = loadConcreteSlots(nextId)
      setSlots(nextSlots)
      const firstAvail = nextSlots.find((s) => !s.status || s.status === 'available')
      setSelectedSlotId(firstAvail?.id || '')
      setError('')
    } catch {
      setLoadError('Gagal memuat slot ketersediaan dosen.')
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!selectedSlot) {
      setError('Tidak ada slot tersedia untuk dosen yang dipilih.')
      return
    }
    if (!topic.trim()) {
      setError('Topik konsultasi wajib diisi.')
      return
    }

    const res = createAppointment({
      slotId: selectedSlot.id,
      lecturerId: selectedLecturer.id,
      lecturerName: selectedLecturer.name,
      date: selectedSlot.date,
      time: selectedSlot.time,
      topic,
      notes,
    })

    if (!res.ok) {
      setError(res.message)
      return
    }

    setConfirmed(res.data)
    setTopic('')
    setNotes('')
    const updatedSlots = loadConcreteSlots(lecturerId)
    setSlots(updatedSlots)
    const firstAvail = updatedSlots.find((s) => !s.status || s.status === 'available')
    setSelectedSlotId(firstAvail?.id || '')
  }

  return (
    <>
      <PageHeader
        eyebrow="BOOKING BIMBINGAN"
        title="Jadwalkan Konsultasi Dosen"
        description="Pilih slot konkret 4 minggu ke depan. Maksimal 2 appointment aktif, minimal 2 jam sebelum sesi, dan tidak boleh bentrok."
      />

      {confirmed && (
        <div className="booking-confirmed-wrap" role="status">
          <div className="inline-success">
            <Check size={16} /> Appointment <strong>{confirmed.id}</strong> langsung{' '}
            <StatusBadge status={confirmed.status} /> untuk {confirmed.date} pukul {confirmed.time}.
          </div>
          <TicketCard
            displayNumber={confirmed.time}
            ticketCode={confirmed.id}
            serviceId="pmb"
            serviceName={`Bimbingan · ${confirmed.lecturer_name}`}
            location={confirmed.topic}
            status={confirmed.status}
            loket={confirmed.date}
            dateLabel={`${confirmed.date} · ${confirmed.time} WIB`}
          />
        </div>
      )}

      {error && (
        <div className="inline-error" role="alert">
          {error}
        </div>
      )}

      <form className="booking-layout" onSubmit={handleSubmit} noValidate>
        <div className="booking-form-column">
          <Card className="booking-step-card">
            <div className="form-section-title">
              <span className="form-step">01</span>
              <div>
                <h2>Pilih Dosen</h2>
                <p>Pilih dosen pembimbing atau pengampu yang ingin Anda temui.</p>
              </div>
            </div>
            <div className="lecturer-options" role="radiogroup" aria-label="Pilih dosen">
              {bookingLecturers.map((lec) => {
                const selected = lec.id === lecturerId
                return (
                  <button
                    key={lec.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`lecturer-option${selected ? ' selected' : ''}`}
                    onClick={() => handleSelectLecturer(lec.id)}
                  >
                    <span className="lecturer-info">
                      <strong>{lec.name}</strong>
                      <small>{lec.department}</small>
                    </span>
                    <span className="lecturer-radio" aria-hidden="true">
                      {selected && <i />}
                    </span>
                  </button>
                )
              })}
            </div>
          </Card>

          <Card className="booking-step-card">
            <div className="form-section-title">
              <span className="form-step">02</span>
              <div>
                <h2>Pilih Slot Tanggal Konkret</h2>
                <p>
                  Slot berasal dari jadwal mingguan dosen (4 minggu ke depan) dikurangi hari libur.
                  Slot yang sudah dipesan atau diblokir menampilkan alasan langsung di dalam chip.
                </p>
              </div>
            </div>

            <span className="slot-label booking-slot-heading">
              <Clock3 size={13} /> SLOT TERSEDIA ({availableSlots.length} dari {slots.length} slot)
            </span>

            {loading ? (
              <LoadingState lines={3} />
            ) : loadError ? (
              <ErrorState
                illustration={<KalenderIllustration />}
                title="Gagal memuat slot dosen"
                description={loadError}
                onRetry={() => handleSelectLecturer(lecturerId)}
              />
            ) : slots.length === 0 ? (
              <EmptyState
                illustration={<KalenderIllustration />}
                title="Belum ada slot tersedia"
                description="Dosen ini belum memiliki slot konsultasi yang tersedia dalam 4 minggu ke depan."
              />
            ) : (
              <div className="slot-grid">
                {slots.slice(0, 18).map((s) => {
                  const chipStatus = s.status || 'available'
                  const chipLabel = `${s.day_name ? s.day_name.slice(0, 3) + ', ' : ''}${s.date} · ${s.time}`
                  const chipReason =
                    chipStatus === 'booked'
                      ? 'dipesan'
                      : chipStatus === 'blocked'
                        ? s.reason || 'libur/rapat'
                        : ''
                  return (
                    <SlotChip
                      key={s.id}
                      label={chipLabel}
                      status={chipStatus}
                      selected={selectedSlot?.id === s.id}
                      reason={chipReason}
                      onClick={() => setSelectedSlotId(s.id)}
                    />
                  )
                })}
              </div>
            )}

            <div className="booking-fields-stack">
              <Field
                id="booking-topic"
                label="Topik / Keperluan Konsultasi *"
                hint="Jelaskan agenda utama bimbingan agar dosen dapat menyiapkan berkas."
              >
                <input
                  id="booking-topic"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Contoh: Konsultasi KRS atau Bab 3 Skripsi"
                  aria-describedby="booking-topic-hint"
                  required
                />
              </Field>

              <Field
                id="booking-notes"
                label="Catatan Tambahan (Opsional)"
                hint="Ringkasan pertanyaan atau dokumen yang dibawa."
              >
                <input
                  id="booking-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ringkasan materi yang ingin dibahas"
                  aria-describedby="booking-notes-hint"
                />
              </Field>
            </div>
          </Card>
        </div>

        <Card className="booking-summary">
          <span className="eyebrow">RINGKASAN</span>
          <h2>Detail Booking</h2>
          <p>Appointment langsung berstatus confirmed setelah dikirim.</p>
          <div className="summary-rule" />
          <div className="summary-item">
            <span>DOSEN</span>
            <strong>{selectedLecturer.name}</strong>
          </div>
          <div className="summary-item">
            <span>TANGGAL</span>
            <strong>{selectedSlot ? selectedSlot.date : '-'}</strong>
          </div>
          <div className="summary-item">
            <span>WAKTU</span>
            <strong>{selectedSlot ? `${selectedSlot.time} WIB` : '-'}</strong>
          </div>
          <div className="summary-note">
            Aturan: Maksimal 2 appointment aktif, lead time minimal 2 jam, dan bebas bentrok.
          </div>
          <Button
            type="submit"
            variant="primary"
            className="booking-submit"
            disabled={!selectedSlot}
          >
            Konfirmasi Booking
          </Button>
        </Card>
      </form>
    </>
  )
}
