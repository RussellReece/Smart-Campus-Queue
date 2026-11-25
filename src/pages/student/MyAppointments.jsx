import { CalendarPlus, Check, Clock3, History } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import Button from '../../components/ui/Button.jsx'
import ConfirmationDialog from '../../components/ui/ConfirmationDialog.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import Modal from '../../components/ui/Modal.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import {
  cancelAppointmentByStudent,
  getAppointments,
} from '../../services/appointmentService.js'
import { formatTimeShort } from '../../utils/clock.js'

const filters = [
  { value: 'all', label: 'Semua' },
  { value: 'confirmed', label: 'Dikonfirmasi' },
  { value: 'completed', label: 'Selesai' },
  { value: 'cancelled_by_student', label: 'Dibatalkan Mahasiswa' },
  { value: 'cancelled_by_lecturer', label: 'Dibatalkan Dosen' },
]

export default function MyAppointments() {
  const [items, setItems] = useState(() => getAppointments())
  const [filter, setFilter] = useState('all')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [cancelTarget, setCancelTarget] = useState(null)
  const [historyTarget, setHistoryTarget] = useState(null)

  const visible =
    filter === 'all' ? items : items.filter((item) => item.status === filter)

  function handleConfirmCancel() {
    if (!cancelTarget) return
    setError('')
    const res = cancelAppointmentByStudent(cancelTarget.id)
    setCancelTarget(null)
    if (!res.ok) {
      setError(res.message)
      return
    }
    setItems(getAppointments())
    setNotice(`Appointment ${cancelTarget.id} berhasil dibatalkan. Slot dikembalikan ke dosen.`)
  }

  return (
    <>
      <PageHeader
        eyebrow="KALENDER BIMBINGAN"
        title="Jadwal Konsultasi Saya"
        description="Pantau appointment aktif dan riwayat bimbingan. Pembatalan minimal 2 jam sebelum sesi."
        action={
          <Link className="button button-primary" to="/student/booking">
            <CalendarPlus size={16} /> Buat Booking
          </Link>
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

      <div className="filter-tabs" role="tablist" aria-label="Filter appointments">
        {filters.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={filter === tab.value}
            className={filter === tab.value ? 'active' : ''}
            onClick={() => setFilter(tab.value)}
          >
            {tab.label}
            <span>
              {tab.value === 'all'
                ? items.length
                : items.filter((item) => item.status === tab.value).length}
            </span>
          </button>
        ))}
      </div>

      <section className="appointment-list-card content-card">
        {visible.length ? (
          visible.map((item) => {
            const parts = String(item.date || '').split('-')
            return (
              <article className="appointment-row stagger-item" key={item.id}>
                <div className="date-tile">
                  <span>BLN {parts[1] || '-'}</span>
                  <strong>{parts[2] || '-'}</strong>
                  <small>{parts[0] || ''}</small>
                </div>
                <div className="appointment-row-main">
                  <div className="appointment-row-title">
                    <h2>{item.topic}</h2>
                    <StatusBadge status={item.status} />
                  </div>
                  <p>
                    {item.lecturer_name} <span>·</span> {item.type}
                  </p>
                  {item.cancel_reason && (
                    <p style={{ color: 'var(--color-danger)', margin: '2px 0 6px' }}>
                      Alasan dosen: {item.cancel_reason}
                    </p>
                  )}
                  <div className="appointment-row-meta">
                    <span>
                      <CalendarPlus size={14} /> {item.date}
                    </span>
                    <span>
                      <Clock3 size={14} /> {item.time} WIB
                    </span>
                  </div>
                </div>
                <div className="appointment-row-actions">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setHistoryTarget(item)}
                  >
                    <History size={14} /> Riwayat
                  </Button>
                  {item.status === 'confirmed' && (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => setCancelTarget(item)}
                    >
                      Batalkan
                    </Button>
                  )}
                </div>
              </article>
            )
          })
        ) : (
          <EmptyState
            title="Belum ada appointment"
            description="Tidak ada appointment pada kategori filter ini."
          />
        )}
      </section>

      <ConfirmationDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        title="Batalkan Appointment?"
        description={
          cancelTarget
            ? `Yakin ingin membatalkan konsultasi "${cancelTarget.topic}" dengan ${cancelTarget.lecturer_name} pada ${cancelTarget.date} pukul ${cancelTarget.time}? Pembatalan hanya diizinkan minimal 2 jam sebelum mulai.`
            : ''
        }
        confirmLabel="Ya, Batalkan"
      />

      <Modal
        open={Boolean(historyTarget)}
        onClose={() => setHistoryTarget(null)}
        title={historyTarget ? `Riwayat Status — ${historyTarget.id}` : ''}
      >
        <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
          {(historyTarget?.status_history || []).map((h, i) => (
            <div
              key={`${h.at}-${i}`}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: 'var(--space-3)',
                border: 'var(--border-w) solid var(--color-line)',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <div>
                <StatusBadge status={h.status} />
                <div style={{ fontSize: 'var(--text-meta)', color: 'var(--color-ink-muted)', marginTop: 'var(--space-1)' }}>
                  {h.note}
                </div>
              </div>
              <span className="tabular-nums" style={{ fontSize: 'var(--text-meta)', color: 'var(--color-ink-muted)' }}>
                {formatTimeShort(h.at)}
              </span>
            </div>
          ))}
        </div>
      </Modal>
    </>
  )
}
