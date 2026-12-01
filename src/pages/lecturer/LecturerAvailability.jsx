import { useState } from 'react'
import { CalendarDays, Check, Plus } from 'lucide-react'
import { KalenderIllustration } from '../../assets/illustrations/Illustrations.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Field from '../../components/ui/Field.jsx'
import Input from '../../components/ui/Input.jsx'
import LoadingState from '../../components/ui/LoadingState.jsx'
import Modal from '../../components/ui/Modal.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Select from '../../components/ui/Select.jsx'
import SlotChip from '../../components/ui/SlotChip.jsx'
import {
  cancelBookedSlot,
  createAvailabilityException,
  createAvailabilityRule,
  getLecturerAvailability,
  removeAvailabilityException,
} from '../../services/availabilityService.js'
import { todayDateString } from '../../utils/clock.js'

const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

function groupSlotsByDate(slots, exceptions) {
  const map = new Map()
  for (const s of slots) {
    if (!map.has(s.date)) {
      map.set(s.date, {
        date: s.date,
        day_name: s.day_name,
        is_exception: exceptions.includes(s.date),
        slots: [],
      })
    }
    map.get(s.date).slots.push(s)
  }
  return Array.from(map.values())
}

export default function LecturerAvailability() {
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [availability, setAvailability] = useState(() => {
    try {
      return getLecturerAvailability('LEC-001')
    } catch {
      return { rules: [], exceptions: [], slots: [] }
    }
  })
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [ruleModal, setRuleModal] = useState(false)
  const [newRule, setNewRule] = useState({
    weekday: '2',
    start_time: '10:00',
    end_time: '12:00',
    duration_minutes: '30',
    valid_from: '',
    valid_until: '',
  })
  const [exceptionDate, setExceptionDate] = useState('')
  const [exceptionError, setExceptionError] = useState('')
  const [cancelSlotTarget, setCancelSlotTarget] = useState(null)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelError, setCancelError] = useState('')
  const [selectedSlotId, setSelectedSlotId] = useState('')

  function reload() {
    setLoading(true)
    setLoadError('')
    try {
      setAvailability(getLecturerAvailability('LEC-001'))
    } catch {
      setLoadError('Gagal memuat jadwal ketersediaan dosen.')
    } finally {
      setLoading(false)
    }
  }

  function handleAddRule(e) {
    e.preventDefault()
    setError('')
    const wd = Number(newRule.weekday)
    const res = createAvailabilityRule({
      weekday: wd,
      day_name: dayNames[wd],
      start_time: newRule.start_time,
      end_time: newRule.end_time,
      duration_minutes: Number(newRule.duration_minutes),
      valid_from: newRule.valid_from,
      valid_until: newRule.valid_until,
    })
    if (!res.ok) {
      setError(res.message)
      return
    }
    reload()
    setRuleModal(false)
    setNotice(`Aturan mingguan hari ${dayNames[wd]} berhasil disimpan.`)
  }

  function handleAddException(e) {
    e.preventDefault()
    setError('')
    setExceptionError('')
    if (!exceptionDate) {
      setExceptionError('Pilih tanggal yang ingin ditandai libur.')
      return
    }
    const res = createAvailabilityException(exceptionDate)
    if (!res.ok) {
      setExceptionError(res.message)
      return
    }
    reload()
    setExceptionDate('')
    setNotice(`Pengecualian tanggal ${exceptionDate} ditambahkan (slot belum dibooking diblokir).`)
  }

  function toggleHoliday(dateStr, isException) {
    setError('')
    if (isException) {
      removeAvailabilityException(dateStr)
      setNotice(`Tanggal ${dateStr} dibuka kembali.`)
    } else {
      createAvailabilityException(dateStr)
      setNotice(`Tanggal ${dateStr} ditandai libur.`)
    }
    reload()
  }

  function handleCancelBookedSlot(e) {
    e.preventDefault()
    if (!cancelReason.trim()) {
      setCancelError('Alasan pembatalan wajib diisi.')
      return
    }
    const res = cancelBookedSlot(cancelSlotTarget.id, cancelReason)
    if (!res.ok) {
      setCancelError(res.message)
      return
    }
    reload()
    setNotice(
      `Slot ${cancelSlotTarget.date} ${cancelSlotTarget.time} diblokir & mahasiswa diberi tahu.`,
    )
    setCancelSlotTarget(null)
    setCancelReason('')
    setCancelError('')
  }

  const todayIso = todayDateString()
  const groupedDays = groupSlotsByDate(availability.slots || [], availability.exceptions || [])

  return (
    <>
      <PageHeader
        eyebrow="ATURAN MINGGUAN (4 MINGGU)"
        title="Ketersediaan Jadwal Dosen"
        description="Aturan mingguan menghasilkan slot tanggal konkret 4 minggu ke depan dengan validasi anti-overlap dan pengecualian libur."
        action={
          <Button
            variant="primary"
            onClick={() => {
              setError('')
              setRuleModal(true)
            }}
          >
            <Plus size={16} /> Tambah Aturan Mingguan
          </Button>
        }
      />

      {notice && (
        <div className="inline-success" role="status">
          <Check size={16} /> {notice}
        </div>
      )}
      {error && (
        <div className="inline-error" role="alert">
          {error}
        </div>
      )}

      <div className="schedule-toolbar content-card">
        <div>
          <span className="eyebrow">TAMBAH PENGECUALIAN LIBUR</span>
          <h2>Tanggal Tidak Tersedia</h2>
        </div>
        <form onSubmit={handleAddException} className="exception-form-row" noValidate>
          <Field
            id="lecturer-exception-date"
            label="Tanggal Libur"
            hint="Slot yang belum dibooking pada tanggal ini akan diblokir."
            error={exceptionError}
          >
            <input
              id="lecturer-exception-date"
              type="date"
              value={exceptionDate}
              onChange={(e) => setExceptionDate(e.target.value)}
              aria-invalid={Boolean(exceptionError)}
              aria-describedby={
                exceptionError ? 'lecturer-exception-date-error' : 'lecturer-exception-date-hint'
              }
            />
          </Field>
          <Button type="submit" variant="outline">
            Tandai Libur
          </Button>
        </form>
      </div>

      {loading ? (
        <Card className="content-card">
          <LoadingState lines={4} />
        </Card>
      ) : loadError ? (
        <Card className="content-card">
          <ErrorState
            illustration={<KalenderIllustration />}
            title="Gagal memuat jadwal ketersediaan"
            description={loadError}
            onRetry={reload}
          />
        </Card>
      ) : groupedDays.length === 0 ? (
        <Card className="content-card">
          <EmptyState
            illustration={<KalenderIllustration />}
            title="Availability dosen kosong"
            description="Tambahkan aturan mingguan untuk mulai membentuk slot konsultasi 4 minggu ke depan."
            action={
              <Button variant="outline" onClick={() => setRuleModal(true)}>
                <Plus size={16} /> Tambah Aturan Mingguan
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="schedule-list">
          {groupedDays.map((day) => (
            <article
              key={day.date}
              className={`schedule-day content-card${day.is_exception ? ' day-unavailable' : ''}`}
            >
              <div className="schedule-date">
                <span>{day.date.slice(5, 7)}</span>
                <strong>{day.date.slice(8, 10)}</strong>
                <small>{day.day_name.slice(0, 3).toUpperCase()}</small>
              </div>
              <div className="schedule-slots">
                <div className="schedule-day-title">
                  <div>
                    <h2>
                      {day.day_name}, {day.date}
                    </h2>
                    <span>
                      {day.is_exception
                        ? 'Libur / Pengecualian (slot belum dibooking diblokir)'
                        : `${day.slots.length} slot konkret`}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleHoliday(day.date, day.is_exception)}
                  >
                    {day.is_exception ? 'Buka Tanggal' : 'Tandai Libur'}
                  </Button>
                </div>
                <div className="slot-chip-list">
                  {day.slots.map((slot) => {
                    const effectiveStatus =
                      slot.date < todayIso && slot.status === 'available'
                        ? 'past'
                        : slot.status || 'available'
                    const reasonText =
                      effectiveStatus === 'booked'
                        ? slot.booked_by || 'dipesan'
                        : effectiveStatus === 'blocked'
                          ? day.is_exception
                            ? 'libur'
                            : 'diblokir'
                          : ''

                    return (
                      <div key={slot.id} className="slot-action-group">
                        <SlotChip
                          label={slot.time}
                          status={effectiveStatus}
                          selected={selectedSlotId === slot.id}
                          reason={reasonText}
                          onClick={() => setSelectedSlotId(slot.id)}
                        />
                        {effectiveStatus === 'booked' && (
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              setCancelSlotTarget(slot)
                              setCancelReason('')
                              setCancelError('')
                            }}
                            aria-label={`Batalkan dan beri tahu slot ${slot.date} ${slot.time}`}
                          >
                            Batalkan & Beri Tahu
                          </Button>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
              <div className={`day-status${!day.is_exception ? ' day-status-open' : ''}`}>
                <CalendarDays size={13} aria-hidden="true" /> {day.is_exception ? 'Libur' : 'Aktif'}
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={ruleModal}
        onClose={() => setRuleModal(false)}
        title="Tambah Aturan Mingguan"
      >
        <form onSubmit={handleAddRule} className="modal-form-stack">
          <Select
            id="rule-day"
            label="Hari"
            value={newRule.weekday}
            onChange={(e) => setNewRule({ ...newRule, weekday: e.target.value })}
            options={[
              { value: '1', label: 'Senin' },
              { value: '2', label: 'Selasa' },
              { value: '3', label: 'Rabu' },
              { value: '4', label: 'Kamis' },
              { value: '5', label: 'Jumat' },
            ]}
          />
          <div className="modal-form-two-col">
            <Input
              id="rule-start"
              label="Jam Mulai"
              type="time"
              value={newRule.start_time}
              onChange={(e) => setNewRule({ ...newRule, start_time: e.target.value })}
              required
            />
            <Input
              id="rule-end"
              label="Jam Selesai"
              type="time"
              value={newRule.end_time}
              onChange={(e) => setNewRule({ ...newRule, end_time: e.target.value })}
              required
            />
          </div>
          <Select
            id="rule-duration"
            label="Durasi Slot"
            value={newRule.duration_minutes}
            onChange={(e) => setNewRule({ ...newRule, duration_minutes: e.target.value })}
            options={[
              { value: '30', label: '30 Menit (Default)' },
              { value: '45', label: '45 Menit' },
              { value: '60', label: '60 Menit' },
            ]}
          />
          <div className="modal-form-two-col">
            <Input
              id="rule-valid-from"
              label="Berlaku Mulai (Opsional)"
              type="date"
              value={newRule.valid_from}
              onChange={(e) => setNewRule({ ...newRule, valid_from: e.target.value })}
            />
            <Input
              id="rule-valid-until"
              label="Berlaku Sampai (Opsional)"
              type="date"
              value={newRule.valid_until}
              onChange={(e) => setNewRule({ ...newRule, valid_until: e.target.value })}
            />
          </div>
          <div className="modal-actions-end">
            <Button variant="outline" onClick={() => setRuleModal(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              Simpan Aturan
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(cancelSlotTarget)}
        onClose={() => setCancelSlotTarget(null)}
        title="Batalkan dan Beri Tahu Mahasiswa"
      >
        <form onSubmit={handleCancelBookedSlot} className="modal-form-stack" noValidate>
          <p className="modal-meta-copy">
            Slot <strong>{cancelSlotTarget?.date}</strong> pukul{' '}
            <strong>{cancelSlotTarget?.time}</strong> sudah dibooking oleh{' '}
            <strong>{cancelSlotTarget?.booked_by || 'Mahasiswa'}</strong>.
          </p>
          <Field
            id="slot-cancel-reason"
            label="Alasan Pembatalan (Wajib)"
            hint="Alasan ini akan dikirim sebagai notifikasi ke mahasiswa."
            error={cancelError}
          >
            <textarea
              id="slot-cancel-reason"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Jelaskan alasan penutupan slot ini..."
              aria-invalid={Boolean(cancelError)}
              aria-describedby={
                cancelError ? 'slot-cancel-reason-error' : 'slot-cancel-reason-hint'
              }
              required
            />
          </Field>
          <div className="modal-actions-end">
            <Button variant="outline" onClick={() => setCancelSlotTarget(null)}>
              Batal
            </Button>
            <Button type="submit" variant="danger">
              Batalkan dan Beri Tahu
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
