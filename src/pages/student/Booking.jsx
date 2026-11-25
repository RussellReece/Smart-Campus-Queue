import { useState } from 'react'
import { CalendarDays, Check, Clock3 } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import { lecturers } from '../../mocks/lecturerData.js'
import { createAppointment } from '../../services/appointmentService.js'
import { getAvailableSlots } from '../../services/availabilityService.js'

const bookingLecturers = [
  { id: 'LEC-001', name: 'Dr. Budi Santoso', department: 'Informatika', initials: 'BS', color: 'mint' },
  ...lecturers,
]

export default function Booking() {
  const [lecturerId, setLecturerId] = useState(bookingLecturers[0].id)
  const [slots, setSlots] = useState(() => getAvailableSlots(bookingLecturers[0].id))
  const [selectedSlotId, setSelectedSlotId] = useState(() => {
    const initial = getAvailableSlots(bookingLecturers[0].id)
    return initial[0]?.id || ''
  })
  const [topic, setTopic] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [confirmed, setConfirmed] = useState(null)

  const selectedLecturer =
    bookingLecturers.find((l) => l.id === lecturerId) || bookingLecturers[0]
  const selectedSlot = slots.find((s) => s.id === selectedSlotId) || slots[0] || null

  function handleSelectLecturer(nextId) {
    setLecturerId(nextId)
    const nextSlots = getAvailableSlots(nextId)
    setSlots(nextSlots)
    setSelectedSlotId(nextSlots[0]?.id || '')
    setError('')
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
    const updatedSlots = getAvailableSlots(lecturerId)
    setSlots(updatedSlots)
    setSelectedSlotId(updatedSlots[0]?.id || '')
  }

  return (
    <>
      <PageHeader
        eyebrow="BOOKING BIMBINGAN"
        title="Jadwalkan Konsultasi Dosen"
        description="Pilih slot konkret 4 minggu ke depan. Maksimal 2 appointment aktif, minimal 2 jam sebelum sesi, dan tidak boleh bentrok."
      />

      {confirmed && (
        <div className="inline-success" role="status">
          <Check size={16} /> Appointment <strong>{confirmed.id}</strong> langsung{' '}
          <StatusBadge status={confirmed.status} /> untuk {confirmed.date} pukul {confirmed.time}.
        </div>
      )}

      {error && (
        <div className="inline-error" role="alert">
          {error}
        </div>
      )}

      <form className="booking-layout" onSubmit={handleSubmit}>
        <div className="booking-form-column">
          <Card className="booking-step-card">
            <div className="form-section-title">
              <span className="form-step">01</span>
              <div>
                <h2>Pilih Dosen</h2>
                <p>Pilih dosen pembimbing atau pengampu yang ingin Anda temui.</p>
              </div>
            </div>
            <div className="lecturer-options">
              {bookingLecturers.map((lec) => {
                const selected = lec.id === lecturerId
                return (
                  <button
                    key={lec.id}
                    type="button"
                    className={`lecturer-option${selected ? ' selected' : ''}`}
                    onClick={() => handleSelectLecturer(lec.id)}
                  >
                    <span className="lecturer-avatar">{lec.initials}</span>
                    <span className="lecturer-info">
                      <strong>{lec.name}</strong>
                      <small>{lec.department}</small>
                    </span>
                    <span className="lecturer-radio">{selected && <i />}</span>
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
                <p>Slot berasal dari jadwal mingguan dosen (4 minggu ke depan) dikurangi hari libur.</p>
              </div>
            </div>

            <span className="slot-label" style={{ marginTop: 16 }}>
              <Clock3 size={13} /> SLOT TERSEDIA ({slots.length})
            </span>

            {slots.length === 0 ? (
              <EmptyState
                title="Belum ada slot tersedia"
                description="Dosen ini belum memiliki slot konsultasi yang tersedia dalam 4 minggu ke depan."
              />
            ) : (
              <div className="slot-grid">
                {slots.slice(0, 18).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`time-slot${selectedSlot?.id === s.id ? ' selected' : ''}`}
                    onClick={() => setSelectedSlotId(s.id)}
                  >
                    <CalendarDays size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                    {s.day_name.slice(0, 3)}, {s.date} · {s.time}
                  </button>
                ))}
              </div>
            )}

            <label className="field-label">
              <span>Topik / Keperluan Konsultasi *</span>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Contoh: Konsultasi KRS atau Bab 3 Skripsi"
                required
              />
            </label>

            <label className="field-label">
              <span>Catatan Tambahan (Opsional)</span>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ringkasan materi yang ingin dibahas"
              />
            </label>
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
