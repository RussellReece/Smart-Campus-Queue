import { useCallback, useState } from 'react'
import { Check } from 'lucide-react'
import { KalenderIllustration } from '../../assets/illustrations/Illustrations.jsx'
import AppointmentCard from '../../components/ui/AppointmentCard.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Field from '../../components/ui/Field.jsx'
import LoadingState from '../../components/ui/LoadingState.jsx'
import Modal from '../../components/ui/Modal.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import SearchInput from '../../components/ui/SearchInput.jsx'
import usePolling from '../../hooks/usePolling.js'
import {
  cancelAppointmentByLecturer,
  completeAppointment,
  getAppointments,
} from '../../services/appointmentService.js'

const filters = [
  { value: 'all', label: 'Semua' },
  { value: 'confirmed', label: 'Dikonfirmasi' },
  { value: 'completed', label: 'Selesai' },
  { value: 'cancelled_by_student', label: 'Dibatalkan Mahasiswa' },
  { value: 'cancelled_by_lecturer', label: 'Dibatalkan Dosen' },
]

export default function LecturerAppointments() {
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [appointments, setAppointments] = useState(() => {
    try {
      return getAppointments()
    } catch {
      return []
    }
  })
  const [activeFilter, setActiveFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelError, setCancelError] = useState('')

  const syncAppointments = useCallback(() => {
    try {
      setAppointments(getAppointments())
    } catch {
      // Abaikan kegagalan sinkronisasi latar belakang
    }
  }, [])

  usePolling(syncAppointments, 10000, true, { syncStorageWhenHidden: true })

  function reload() {
    setLoading(true)
    setLoadError('')
    try {
      setAppointments(getAppointments())
    } catch {
      setLoadError('Gagal memuat daftar appointment mahasiswa.')
    } finally {
      setLoading(false)
    }
  }

  function handleComplete(item) {
    setActionError('')
    const res = completeAppointment(item.id)
    if (res && !res.ok) {
      setActionError(res.message || 'Gagal menyelesaikan appointment.')
      return
    }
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
        description="Appointment langsung berstatus dikonfirmasi. Dosen dapat menyelesaikan sesi atau membatalkan dengan alasan wajib."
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
      {actionError && (
        <div className="inline-error" role="alert">
          {actionError}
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

      {loading ? (
        <Card className="content-card">
          <LoadingState lines={4} />
        </Card>
      ) : loadError ? (
        <Card className="content-card">
          <ErrorState
            illustration={<KalenderIllustration />}
            title="Gagal memuat appointment"
            description={loadError}
            onRetry={reload}
          />
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="content-card">
          <EmptyState
            illustration={<KalenderIllustration />}
            title="Tidak ada appointment"
            description="Belum ada jadwal bimbingan yang sesuai dengan filter atau pencarian Anda."
          />
        </Card>
      ) : (
        <div className="lecturer-appt-grid">
          {filtered.map((item) => (
            <AppointmentCard
              key={item.id}
              appointmentId={item.id}
              date={item.date}
              time={item.time}
              lecturerName={`${item.student_name} (NIM ${item.nim})`}
              personLabel="MAHASISWA"
              topic={item.topic}
              status={item.status}
            >
              {item.cancel_reason && (
                <p className="appt-cancel-reason">Alasan pembatalan: {item.cancel_reason}</p>
              )}
              {item.status === 'confirmed' && (
                <div className="card-inline-actions">
                  <Button size="sm" variant="primary" onClick={() => handleComplete(item)}>
                    Selesaikan
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => openCancel(item)}>
                    Batalkan
                  </Button>
                </div>
              )}
            </AppointmentCard>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Batalkan Appointment"
      >
        <form onSubmit={handleCancelSubmit} className="modal-form-stack" noValidate>
          <p className="modal-meta-copy">
            Mahasiswa: <strong>{cancelTarget?.student_name}</strong> ({cancelTarget?.date}{' '}
            {cancelTarget?.time})
          </p>
          <Field
            id="cancel-reason"
            label="Alasan Pembatalan (Wajib)"
            hint="Alasan ini akan dikirim sebagai notifikasi ke mahasiswa."
            error={cancelError}
          >
            <textarea
              id="cancel-reason"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Contoh: Ada rapat mendadak fakultas, silakan pilih jadwal lain."
              aria-invalid={Boolean(cancelError)}
              aria-describedby={cancelError ? 'cancel-reason-error' : 'cancel-reason-hint'}
              required
            />
          </Field>
          <div className="modal-actions-end">
            <Button variant="outline" onClick={() => setCancelTarget(null)}>
              Tutup
            </Button>
            <Button type="submit" variant="danger">
              Batalkan & Beri Tahu
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
