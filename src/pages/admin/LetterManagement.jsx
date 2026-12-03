import { Check, FileText, History } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import Modal from '../../components/ui/Modal.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import Textarea from '../../components/ui/Textarea.jsx'
import usePolling from '../../hooks/usePolling.js'
import { getLetters, updateLetterStatus } from '../../services/letterService.js'
import { formatTimeShort } from '../../utils/clock.js'

export default function LetterManagement() {
  const [searchParams] = useSearchParams()
  const initialStatus = searchParams.get('status') || 'all'
  const [requests, setRequests] = useState(() => getLetters())
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')
  const [filter, setFilter] = useState(
    [
      'all',
      'submitted',
      'processing',
      'revision',
      'ready_for_pickup',
      'completed',
      'rejected',
      'cancelled_by_student',
    ].includes(initialStatus)
      ? initialStatus
      : 'all'
  )
  const [noteModal, setNoteModal] = useState(null)
  const [noteText, setNoteText] = useState('')
  const [historyTarget, setHistoryTarget] = useState(null)

  const syncLetters = useCallback(() => {
    setRequests(getLetters())
  }, [])

  usePolling(syncLetters, 10000, true, { syncStorageWhenHidden: true })

  const visible =
    filter === 'all' ? requests : requests.filter((r) => r.status === filter)

  function handleStatus(id, status, note = '') {
    setActionError('')
    const res = updateLetterStatus(id, status, note)
    if (res && !res.ok) {
      setActionError(res.message || 'Gagal memperbarui status surat.')
      return false
    }
    setRequests(getLetters())
    setNotice(`Status surat ${id} diperbarui menjadi ${status}.`)
    return true
  }

  function handleNoteSubmit(e) {
    e.preventDefault()
    if (!noteModal) return
    const ok = handleStatus(noteModal.id, noteModal.nextStatus, noteText)
    if (!ok) return
    setNoteModal(null)
    setNoteText('')
  }

  const columns = [
    {
      key: 'student',
      label: 'Mahasiswa',
      render: (row) => (
        <div>
          <strong>{row.student_name || 'Mahasiswa'}</strong>
          <span className="table-subtext">NIM {row.nim || '-'}</span>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Dokumen',
      render: (row) => (
        <div>
          <strong>{row.type}</strong>
          <span className="table-subtext">
            {row.id} {row.resubmission_count ? `· Revisi #${row.resubmission_count}` : ''}
          </span>
        </div>
      ),
    },
    {
      key: 'purpose',
      label: 'Keperluan',
      render: (row) => (
        <div>
          <span>{row.purpose}</span>
          {row.note && <span className="table-subtext">Catatan: {row.note}</span>}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Aksi',
      render: (row) => (
        <div className="table-actions">
          {row.status === 'submitted' && (
            <>
              <button
                type="button"
                className="table-action table-action-green"
                onClick={() => handleStatus(row.id, 'processing', 'Sedang diproses Admin')}
              >
                Proses
              </button>
              <button
                type="button"
                className="table-action"
                onClick={() => {
                  setNoteModal({ id: row.id, nextStatus: 'revision', title: 'Minta Revisi' })
                  setNoteText('')
                }}
              >
                Revisi
              </button>
              <button
                type="button"
                className="table-action table-action-red"
                onClick={() => {
                  setNoteModal({ id: row.id, nextStatus: 'rejected', title: 'Tolak Pengajuan' })
                  setNoteText('')
                }}
              >
                Tolak
              </button>
            </>
          )}
          {row.status === 'processing' && (
            <>
              <button
                type="button"
                className="table-action table-action-green"
                onClick={() =>
                  handleStatus(row.id, 'ready_for_pickup', 'Dokumen siap diambil di loket Tata Usaha.')
                }
              >
                Siap Diambil
              </button>
              <button
                type="button"
                className="table-action"
                onClick={() => {
                  setNoteModal({ id: row.id, nextStatus: 'revision', title: 'Minta Revisi' })
                  setNoteText('')
                }}
              >
                Revisi
              </button>
            </>
          )}
          {row.status === 'ready_for_pickup' && (
            <button
              type="button"
              className="table-action table-action-green"
              onClick={() => handleStatus(row.id, 'completed', 'Dokumen telah diambil mahasiswa.')}
            >
              <Check size={13} /> Tandai Sudah Diambil
            </button>
          )}
          <button
            type="button"
            className="table-action"
            onClick={() => setHistoryTarget(row)}
            aria-label={`Riwayat ${row.id}`}
          >
            <History size={13} />
          </button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        eyebrow="LAYANAN SURAT"
        title="Manajemen Pengajuan Surat"
        description="Proses surat mahasiswa, kirim permintaan revisi, siapkan pengambilan, dan tandai selesai."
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

      <div className="admin-queue-summary letter-summary">
        <div>
          <span className="summary-icon">
            <FileText size={18} />
          </span>
          <span>
            <small>DIAJUKAN / DIPROSES</small>
            <strong>
              {requests.filter((r) => r.status === 'submitted' || r.status === 'processing').length}{' '}
              <em>pengajuan</em>
            </strong>
          </span>
        </div>
        <div>
          <span className="summary-icon">
            <History size={18} />
          </span>
          <span>
            <small>PERLU REVISI</small>
            <strong>
              {requests.filter((r) => r.status === 'revision').length} <em>surat</em>
            </strong>
          </span>
        </div>
        <div>
          <span className="summary-icon">
            <Check size={18} />
          </span>
          <span>
            <small>SIAP DIAMBIL</small>
            <strong>
              {requests.filter((r) => r.status === 'ready_for_pickup').length} <em>surat</em>
            </strong>
          </span>
        </div>
      </div>

      <Card className="management-card">
        <div className="management-toolbar">
          <div>
            <span className="eyebrow">DAFTAR SURAT</span>
            <h2>Total {visible.length} Pengajuan</h2>
          </div>
          <label className="select-control">
            <span className="sr-only">Filter status surat</span>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">Semua Status</option>
              <option value="submitted">Diajukan</option>
              <option value="processing">Diproses</option>
              <option value="revision">Perlu Revisi</option>
              <option value="ready_for_pickup">Siap Diambil</option>
              <option value="completed">Selesai</option>
              <option value="rejected">Ditolak</option>
              <option value="cancelled_by_student">Dibatalkan</option>
            </select>
          </label>
        </div>

        <DataTable
          columns={columns}
          data={visible}
          emptyTitle="Tidak ada pengajuan surat"
          emptyDescription="Belum ada surat pada kategori filter ini."
        />
      </Card>

      <Modal
        open={Boolean(noteModal)}
        onClose={() => setNoteModal(null)}
        title={noteModal ? `${noteModal.title} — ${noteModal.id}` : ''}
      >
        <form onSubmit={handleNoteSubmit} style={{ display: 'grid', gap: 14 }}>
          <Textarea
            id="letter-admin-note"
            label="Catatan untuk Mahasiswa (Wajib)"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Tuliskan alasan atau perbaikan yang diperlukan..."
            required
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button variant="outline" onClick={() => setNoteModal(null)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              Simpan Status
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(historyTarget)}
        onClose={() => setHistoryTarget(null)}
        title={historyTarget ? `StatusHistory — ${historyTarget.id}` : ''}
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
