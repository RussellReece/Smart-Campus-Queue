import { useState } from 'react'
import { CalendarDays, Check, Clock3, Plus, Trash2 } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import Modal from '../../components/ui/Modal.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Select from '../../components/ui/Select.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import Textarea from '../../components/ui/Textarea.jsx'
import {
  cancelBookedSlot,
  createAvailabilityException,
  createAvailabilityRule,
  getLecturerAvailability,
  removeAvailabilityException,
} from '../../services/availabilityService.js'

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
  const [availability, setAvailability] = useState(() => getLecturerAvailability('LEC-001'))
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
  const [cancelSlotTarget, setCancelSlotTarget] = useState(null)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelError, setCancelError] = useState('')

  function reload() {
    setAvailability(getLecturerAvailability('LEC-001'))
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
    const res = createAvailabilityException(exceptionDate)
    if (!res.ok) {
      setError(res.message)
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
      `Slot ${cancelSlotTarget.date} ${cancelSlotTarget.time} diblokir & mahasiswa diberi tahu.`
    )
    setCancelSlotTarget(null)
    setCancelReason('')
    setCancelError('')
  }

  const groupedDays = groupSlotsByDate(availability.slots || [], availability.exceptions || [])

  return (
    <>
      <PageHeader
        eyebrow="ATURAN MINGGUAN (4 MINGGU)"
        title="Ketersediaan Jadwal Dosen"
        description="Aturan mingguan menghasilkan slot tanggal konkret 4 minggu ke depan dengan validasi anti-overlap dan pengecualian libur."
        action={
          <Button variant="primary" onClick={() => { setError(''); setRuleModal(true) }}>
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
        <form onSubmit={handleAddException} style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
          <input
            type="date"
            value={exceptionDate}
            onChange={(e) => setExceptionDate(e.target.value)}
            aria-label="Tanggal libur"
            style={{
              minHeight: 'var(--target-min)',
              border: 'var(--border-w) solid var(--color-ink)',
              borderRadius: 'var(--radius-sm)',
              padding: '0 var(--space-3)',
              background: 'var(--color-card)',
              color: 'var(--color-ink)',
            }}
          />
          <Button type="submit" size="sm" variant="outline">
            Tandai Libur
          </Button>
        </form>
      </div>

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
                {day.slots.map((slot) => (
                  <span
                    key={slot.id}
                    className={`slot-chip${
                      slot.status === 'booked'
                        ? ' slot-chip-booked'
                        : slot.status === 'blocked'
                          ? ' slot-chip-blocked'
                          : ''
                    }`}
                  >
                    <Clock3 size={13} />
                    <span>{slot.time}</span>
                    <StatusBadge status={slot.status} />
                    {slot.status === 'booked' && (
                      <button
                        type="button"
                        onClick={() => {
                          setCancelSlotTarget(slot)
                          setCancelReason('')
                          setCancelError('')
                        }}
                        aria-label={`Batalkan slot ${slot.time}`}
                        title="Batalkan dan beri tahu"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </span>
                ))}
              </div>
            </div>
            <div className={`day-status${!day.is_exception ? ' day-status-open' : ''}`}>
              <CalendarDays size={13} /> {day.is_exception ? 'Libur' : 'Aktif'}
            </div>
          </article>
        ))}
      </div>

      <Modal
        open={ruleModal}
        onClose={() => setRuleModal(false)}
        title="Tambah Aturan Mingguan"
      >
        <form onSubmit={handleAddRule} style={{ display: 'grid', gap: 14 }}>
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
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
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
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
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
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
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
        <form onSubmit={handleCancelBookedSlot} style={{ display: 'grid', gap: 'var(--space-4)' }}>
          <p style={{ margin: 0, fontSize: 'var(--text-label)', color: 'var(--color-ink-muted)' }}>
            Slot <strong>{cancelSlotTarget?.date}</strong> pukul{' '}
            <strong>{cancelSlotTarget?.time}</strong> sudah dibooking oleh{' '}
            <strong>{cancelSlotTarget?.booked_by || 'Mahasiswa'}</strong>.
          </p>
          <Textarea
            id="slot-cancel-reason"
            label="Alasan Pembatalan (Wajib)"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Jelaskan alasan penutupan slot ini..."
            error={cancelError}
            required
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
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
