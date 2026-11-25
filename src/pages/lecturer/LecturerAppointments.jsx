import { useState } from 'react'
import { CalendarDays, Check, Clock3, UserRound } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import Input from '../../components/ui/Input.jsx'
import Modal from '../../components/ui/Modal.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import SearchInput from '../../components/ui/SearchInput.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import Textarea from '../../components/ui/Textarea.jsx'
import {
  cancelAppointmentByLecturer,
  completeAppointment,
  getAppointments,
  rescheduleAppointment,
} from '../../services/appointmentService.js'

const filters = [
  { value: 'all', label: 'Semua' },
  { value: 'confirmed', label: 'Dikonfirmasi' },
  { value: 'completed', label: 'Selesai' },
  { value: 'cancelled_by_student', label: 'Dibatalkan Mahasiswa' },
  { value: 'cancelled_by_lecturer', label: 'Dibatalkan Dosen' },
]

export default function LecturerAppointments() {
  const [appointments, setAppointments] = useState(() => getAppointments())
  const [activeFilter, setActiveFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelError, setCancelError] = useState('')
  const [rescheduleTarget, setRescheduleTarget] = useState(null)
  const [newDate, setNewDate] = useState('')
  const [newTime, setNewTime] = useState('')

  function reload() {
    setAppointments(getAppointments())
  }

  function handleComplete(item) {
    completeAppointment(item.id)
    reload()
    setNotice(`Bimbingan dengan ${item.student_name} ditandai selesai.`)
  }

  function openCancel(item) {
    setCancelTarget(item)
    setCancelReason('')
    setCancelError('')
  }

  function handleCancelSubmit(e) {
    e.preventDefault()
    if (!cancelReason.trim()) {
      setCancelError('Alasan pembatalan wajib diisi.')
      return
    }
    const res = cancelAppointmentByLecturer(cancelTarget.id, cancelReason)
    if (!res.ok) {
      setCancelError(res.message)
      return
    }
    reload()
    setNotice(`Appointment ${cancelTarget.student_name} dibatalkan dan notifikasi dikirim.`)
    setCancelTarget(null)
  }

  function openReschedule(item) {
    setRescheduleTarget(item)
    setNewDate(item.date)
    setNewTime(item.time)
  }

  function handleReschedule(e) {
    e.preventDefault()
    if (!rescheduleTarget) return
    rescheduleAppointment(rescheduleTarget.id, newDate, newTime)
    reload()
    setNotice(
      `Jadwal ${rescheduleTarget.student_name} dipindahkan ke ${newDate} pukul ${newTime} (dicatat di riwayat).`
    )
    setRescheduleTarget(null)
  }

  const filtered = appointments.filter((item) => {
    const matchesStatus = activeFilter === 'all' || item.status === activeFilter
    const q = search.trim().toLowerCase()
    const matchesSearch =
      !q ||
      item.student_name.toLowerCase().includes(q) ||
      item.topic.toLowerCase().includes(q) ||
      item.nim.toLowerCase().includes(q)
    return matchesStatus && matchesSearch
  })

  return (
    <>
      <PageHeader
        eyebrow="JADWAL BIMBINGAN"
        title="Daftar Appointment Mahasiswa"
        description="Appointment berstatus confirmed. Pembatalan oleh dosen wajib menyertakan alasan."
        action={
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari mahasiswa atau topik..."
            ariaLabel="Cari appointment"
          />
        }
      />

      {notice && (
        <div className="inline-success" role="status">
          <Check size={16} /> {notice}
        </div>
      )}

      <div className="filter-tabs" role="tablist" aria-label="Filter status appointment">
        {filters.map((tab) => {
          const count =
            tab.value === 'all'
              ? appointments.length
              : appointments.filter((a) => a.status === tab.value).length
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={activeFilter === tab.value}
              className={activeFilter === tab.value ? 'active' : ''}
              onClick={() => setActiveFilter(tab.value)}
            >
              {tab.label} <span>{count}</span>
            </button>
          )
        })}
      </div>

      <Card className="appointment-list-card">
        {filtered.length === 0 ? (
          <EmptyState
            title="Tidak ada appointment"
            description="Belum ada jadwal bimbingan yang sesuai dengan filter atau pencarian Anda."
          />
        ) : (
          filtered.map((item) => {
            const [, month, day] = item.date.split('-')
            return (
              <div className="appointment-row" key={item.id}>
                <div className="date-tile">
                  <span>BLN {month}</span>
                  <strong>{day}</strong>
                </div>
                <div className="appointment-row-main">
                  <div className="appointment-row-title">
                    <h2>{item.student_name}</h2>
                    <StatusBadge status={item.status} showIcon />
                  </div>
                  <p>
                    {item.topic} <span>•</span> {item.type}
                  </p>
                  {item.cancel_reason && (
                    <p style={{ color: 'var(--color-danger)', margin: '2px 0 6px' }}>
                      Alasan batal: {item.cancel_reason}
                    </p>
                  )}
                  <div className="appointment-row-meta">
                    <span>
                      <UserRound size={13} /> NIM {item.nim}
                    </span>
                    <span>
                      <CalendarDays size={13} /> {item.date}
                    </span>
                    <span>
                      <Clock3 size={13} /> {item.time}
                    </span>
                  </div>
                </div>
                <div className="appointment-row-actions">
                  {item.status === 'confirmed' && (
                    <>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleComplete(item)}
                      >
                        Selesai
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openReschedule(item)}
                      >
                        Reschedule
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => openCancel(item)}
                      >
                        Batalkan
                      </Button>
                    </>
                  )}
                </div>
              </div>
            )
          })
        )}
      </Card>

      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Batalkan Appointment"
      >
        <form onSubmit={handleCancelSubmit} style={{ display: 'grid', gap: 'var(--space-4)' }}>
          <p style={{ margin: 0, fontSize: 'var(--text-label)', color: 'var(--color-ink-muted)' }}>
            Mahasiswa: <strong>{cancelTarget?.student_name}</strong> ({cancelTarget?.date} {cancelTarget?.time})
          </p>
          <Textarea
            id="cancel-reason"
            label="Alasan Pembatalan (Wajib)"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Contoh: Ada rapat mendadak fakultas, silakan pilih jadwal lain."
            error={cancelError}
            required
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)' }}>
            <Button variant="outline" onClick={() => setCancelTarget(null)}>
              Tutup
            </Button>
            <Button type="submit" variant="danger">
              Batalkan & Beri Tahu
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title="Jadwalkan Ulang Bimbingan"
      >
        <form onSubmit={handleReschedule} style={{ display: 'grid', gap: 'var(--space-4)' }}>
          <p style={{ margin: 0, fontSize: 'var(--text-label)', color: 'var(--color-ink-muted)' }}>
            Mahasiswa: <strong>{rescheduleTarget?.student_name}</strong>
          </p>
          <Input
            id="reschedule-date"
            label="Tanggal Baru"
            type="date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            required
          />
          <Input
            id="reschedule-time"
            label="Waktu Baru"
            type="time"
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
            required
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
            <Button variant="outline" onClick={() => setRescheduleTarget(null)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              Simpan Perubahan
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
