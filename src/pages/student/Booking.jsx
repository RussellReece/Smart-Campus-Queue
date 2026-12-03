import { useState } from 'react'
import { CalendarDays, Check, Clock3 } from 'lucide-react'
import { KalenderIllustration } from '../../assets/illustrations/Illustrations.jsx'
import AppointmentCard from '../../components/ui/AppointmentCard.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Field from '../../components/ui/Field.jsx'
import LoadingState from '../../components/ui/LoadingState.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import SlotChip from '../../components/ui/SlotChip.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import { lecturers } from '../../mocks/lecturerData.js'
import { createAppointment, getAppointments } from '../../services/appointmentService.js'
import { getAvailableSlots } from '../../services/availabilityService.js'
import { isAtLeastHoursAhead } from '../../utils/clock.js'

const bookingLecturers = [
  { id: 'LEC-001', name: 'Dr. Budi Santoso', department: 'Informatika · Akun demo Dosen' },
  ...lecturers,
]

function loadEligibleDates(lecId) {
  const rawSlots = getAvailableSlots(lecId) || []
  const activeAppts = (getAppointments() || []).filter((a) => a.status === 'confirmed')

  const eligible = rawSlots.filter((slot) => {
    if (!isAtLeastHoursAhead(slot.date, slot.time, 2)) return false
    const hasConflict = activeAppts.some(
      (a) => a.date === slot.date && a.time === slot.time,
    )
    return !hasConflict
  })

  const grouped = new Map()
  for (const slot of eligible) {
    if (!grouped.has(slot.date)) {
      grouped.set(slot.date, {
        date: slot.date,
        day_name: slot.day_name || '',
        slots: [],
      })
    }
    grouped.get(slot.date).slots.push(slot)
  }

  return Array.from(grouped.values()).sort((a, b) => a.date.localeCompare(b.date))
}

export default function Booking() {
  const [lecturerId, setLecturerId] = useState(bookingLecturers[0].id)
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [availableDates, setAvailableDates] = useState(() =>
    loadEligibleDates(bookingLecturers[0].id),
  )
  const [selectedDate, setSelectedDate] = useState(() => {
    const initial = loadEligibleDates(bookingLecturers[0].id)
    return initial[0]?.date || ''
  })
  const [selectedSlotId, setSelectedSlotId] = useState(() => {
    const initial = loadEligibleDates(bookingLecturers[0].id)
    return initial[0]?.slots[0]?.id || ''
  })
  const [topic, setTopic] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [confirmed, setConfirmed] = useState(null)

  const selectedLecturer =
    bookingLecturers.find((l) => l.id === lecturerId) || bookingLecturers[0]
  const nearestDate = availableDates[0] || null
  const activeDateGroup =
    availableDates.find((d) => d.date === selectedDate) || availableDates[0] || null
  const slotsForDate = activeDateGroup ? activeDateGroup.slots : []
  const selectedSlot =
    slotsForDate.find((s) => s.id === selectedSlotId) || slotsForDate[0] || null

  function handleSelectLecturer(nextId) {
    setLecturerId(nextId)
    setLoading(true)
    setLoadError('')
    setSelectedDate('')
    setSelectedSlotId('')
    try {
      const nextDates = loadEligibleDates(nextId)
      setAvailableDates(nextDates)
      setSelectedDate(nextDates[0]?.date || '')
      setSelectedSlotId(nextDates[0]?.slots[0]?.id || '')
      setError('')
    } catch {
      setAvailableDates([])
      setLoadError('Gagal memuat ketersediaan jadwal dosen.')
    } finally {
      setLoading(false)
    }
  }

  function handleSelectDate(dateStr) {
    setSelectedDate(dateStr)
    const group = availableDates.find((d) => d.date === dateStr)
    setSelectedSlotId(group?.slots[0]?.id || '')
    setError('')
  }

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!selectedSlot) {
      setError('Tidak ada slot tersedia untuk dosen dan tanggal yang dipilih.')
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
    const updatedDates = loadEligibleDates(lecturerId)
    setAvailableDates(updatedDates)
    const nextGroup =
      updatedDates.find((d) => d.date === selectedDate) || updatedDates[0] || null
    setSelectedDate(nextGroup?.date || '')
    setSelectedSlotId(nextGroup?.slots[0]?.id || '')
  }

  return (
    <>
      <PageHeader
        eyebrow="BOOKING BIMBINGAN"
        title="Jadwalkan Konsultasi Dosen"
        description="Pilih tanggal dan slot yang tersedia dari jadwal dosen (4 minggu ke depan, minimal 2 jam sebelum sesi, dan bebas bentrok)."
      />

      {confirmed && (
        <div className="booking-confirmed-wrap" role="status">
          <div className="inline-success">
            <Check size={16} /> Appointment <strong>{confirmed.id}</strong> langsung{' '}
            <StatusBadge status={confirmed.status} /> untuk {confirmed.date} pukul {confirmed.time}.
          </div>
          <AppointmentCard
            appointmentId={confirmed.id}
            date={confirmed.date}
            time={confirmed.time}
            lecturerName={confirmed.lecturer_name}
            topic={confirmed.topic}
            status={confirmed.status}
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
                <h2>Pilih Tanggal &amp; Slot Tersedia</h2>
                <p>
                  Hanya tanggal yang memiliki slot tersedia (sesuai aturan mingguan dosen, hari
                  libur, minimal 2 jam sebelumnya, dan tidak bentrok) yang dapat dipilih.
                </p>
              </div>
            </div>

            {loading ? (
              <LoadingState lines={3} />
            ) : loadError ? (
              <ErrorState
                illustration={<KalenderIllustration />}
                title="Gagal memuat jadwal dosen"
                description={loadError}
                onRetry={() => handleSelectLecturer(lecturerId)}
              />
            ) : availableDates.length === 0 ? (
              <EmptyState
                illustration={<KalenderIllustration />}
                title="Dosen belum memiliki jadwal tersedia"
                description={`Tidak ada slot konsultasi yang tersedia dalam 4 minggu ke depan untuk ${selectedLecturer.name}. Silakan pilih dosen lain atau periksa kembali nanti.`}
              />
            ) : (
              <div className="booking-date-picker-block">
                {nearestDate && (
                  <div className="nearest-date-bar">
                    <span className="nearest-date-label">
                      <CalendarDays size={14} aria-hidden="true" /> Tanggal tersedia terdekat:
                    </span>
                    <Button
                      size="sm"
                      variant={activeDateGroup?.date === nearestDate.date ? 'dark' : 'outline'}
                      onClick={() => handleSelectDate(nearestDate.date)}
                      aria-label={`Pilih tanggal tersedia terdekat: ${nearestDate.day_name}, ${nearestDate.date}`}
                    >
                      {nearestDate.day_name ? `${nearestDate.day_name}, ` : ''}
                      {nearestDate.date} ({nearestDate.slots.length} slot)
                    </Button>
                  </div>
                )}

                <span className="slot-label booking-slot-heading">
                  <CalendarDays size={13} aria-hidden="true" /> PILIH TANGGAL TERSEDIA (
                  {availableDates.length} HARI)
                </span>

                <div
                  className="date-picker-grid"
                  role="radiogroup"
                  aria-label={`Pilih tanggal tersedia untuk ${selectedLecturer.name}`}
                >
                  {availableDates.map((d) => {
                    const isSelected = activeDateGroup?.date === d.date
                    return (
                      <button
                        key={d.date}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        aria-label={`Pilih tanggal ${d.day_name}, ${d.date} (${d.slots.length} slot tersedia)`}
                        className={`date-choice-btn${isSelected ? ' is-selected' : ''}`}
                        onClick={() => handleSelectDate(d.date)}
                      >
                        <span className="date-choice-day">
                          {d.day_name ? d.day_name.slice(0, 3).toUpperCase() : 'TGL'}
                        </span>
                        <strong className="tabular-nums">{d.date}</strong>
                        <small>{d.slots.length} slot</small>
                      </button>
                    )
                  })}
                </div>

                <span className="slot-label booking-slot-heading">
                  <Clock3 size={13} aria-hidden="true" /> PILIH JAM PADA{' '}
                  {activeDateGroup?.day_name
                    ? `${activeDateGroup.day_name.toUpperCase()}, `
                    : ''}
                  {activeDateGroup?.date} ({slotsForDate.length} SLOT)
                </span>

                <div
                  className="slot-grid"
                  role="group"
                  aria-label={`Pilih jam konsultasi pada ${activeDateGroup?.date}`}
                >
                  {slotsForDate.map((s) => (
                    <SlotChip
                      key={s.id}
                      label={`${s.time} WIB`}
                      status="available"
                      selected={selectedSlot?.id === s.id}
                      onClick={() => setSelectedSlotId(s.id)}
                    />
                  ))}
                </div>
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
