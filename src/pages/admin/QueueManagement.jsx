import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router'
import {
  Check,
  Clock3,
  Download,
  History,
  Megaphone,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  SkipForward,
  UsersRound,
} from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import ConfirmationDialog from '../../components/ui/ConfirmationDialog.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import Input from '../../components/ui/Input.jsx'
import Modal from '../../components/ui/Modal.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Select from '../../components/ui/Select.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import usePolling from '../../hooks/usePolling.js'
import {
  callNextTicket,
  completeTicket,
  createCounter,
  getCounters,
  getQueues,
  recallTicket,
  requeueTicket,
  skipTicket,
  startServingTicket,
  toggleCounter,
} from '../../services/queueService.js'
import { getSettings } from '../../services/settingsService.js'
import { formatTimeShort, nowIso } from '../../utils/clock.js'
import { downloadCsv } from '../../utils/csvExport.js'

function computeNoShowCountdown(calledAt, noShowMinutes, nowMs) {
  if (!calledAt) return null
  const deadline = Date.parse(calledAt) + noShowMinutes * 60 * 1000
  const remainingSec = Math.max(0, Math.floor((deadline - nowMs) / 1000))
  const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0')
  const ss = String(remainingSec % 60).padStart(2, '0')
  return { remainingSec, label: `${mm}:${ss}`, expired: remainingSec === 0 }
}

export default function QueueManagement() {
  const [searchParams] = useSearchParams()
  const initialStatus = searchParams.get('status') || 'all'
  const initialSection = searchParams.get('section') || ''
  const [queues, setQueues] = useState(() => getQueues())
  const [counters, setCounters] = useState(() => getCounters())
  const [activeCounterId, setActiveCounterId] = useState(() => {
    const active = getCounters().find((c) => c.is_active)
    return active?.id || ''
  })
  const [statusFilter, setStatusFilter] = useState(
    ['all', 'waiting', 'called', 'serving', 'completed', 'skipped', 'cancelled'].includes(initialStatus)
      ? initialStatus
      : 'all'
  )
  const [serviceFilter, setServiceFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('')
  const [confirmAction, setConfirmAction] = useState(null)
  const [notice, setNotice] = useState(
    initialSection === 'counters'
      ? 'Menampilkan panel loket: periksa loket aktif atau klik "Kelola Loket" untuk mengatur status.'
      : ''
  )
  const [error, setError] = useState('')
  const [historyTarget, setHistoryTarget] = useState(null)
  const [counterModal, setCounterModal] = useState(false)
  const [counterForm, setCounterForm] = useState({
    code: '',
    name: '',
    location: '',
    service_id: 'pmb',
  })
  const [nowMs, setNowMs] = useState(() => Date.parse(nowIso()))

  const settings = getSettings()
  const noShowMinutes = Number(settings.no_show_minutes) || 3

  const tickClock = useCallback(() => {
    setNowMs(Date.parse(nowIso()))
  }, [])

  usePolling(tickClock, 1000, queues.some((q) => q.status === 'called'))

  function reload() {
    setQueues(getQueues())
    setCounters(getCounters())
  }

  function handleCallNext() {
    setError('')
    setNotice('')
    const res = callNextTicket(activeCounterId)
    if (!res.ok) {
      setError(res.message)
      return
    }
    reload()
    setNotice(`Memanggil ${res.data.display_number} ke ${res.data.counter_name}.`)
  }

  function handleRecall(row) {
    setError('')
    const res = recallTicket(row.id)
    if (!res.ok) {
      setError(res.message)
      return
    }
    reload()
    setNotice(`Panggilan ulang untuk ${row.display_number} (${res.data.recall_count}/2).`)
  }

  function handleStart(row) {
    setError('')
    startServingTicket(row.id)
    reload()
    setNotice(`Mulai melayani ${row.display_number}.`)
  }

  function handleComplete(row) {
    setError('')
    completeTicket(row.id)
    reload()
    setNotice(`Antrean ${row.display_number} selesai dilayani.`)
  }

  function handleSkip(row) {
    setError('')
    skipTicket(row.id)
    reload()
    setNotice(`Antrean ${row.display_number} dilewati (skipped).`)
  }

  function handleRequeue(row) {
    setError('')
    const res = requeueTicket(row.id)
    if (!res.ok) {
      setError(res.message)
      return
    }
    reload()
    setNotice(`${row.display_number} dimasukkan kembali ke akhir antrean (requeue 1/1).`)
  }

  function handleAddCounter(e) {
    e.preventDefault()
    setError('')
    const res = createCounter(counterForm)
    if (!res.ok) {
      setError(res.message)
      return
    }
    reload()
    setCounterForm({ code: '', name: '', location: '', service_id: 'pmb' })
    setCounterModal(false)
    setNotice(`Loket ${res.data.name} ditambahkan.`)
  }

  function handleToggleCounter(counter) {
    toggleCounter(counter.id, !counter.is_active)
    reload()
    setNotice(`Status ${counter.name} diperbarui.`)
  }

  function handleExportCsv() {
    downloadCsv(
      'smartcampus-queues.csv',
      ['Nomor', 'Kode Tracking', 'Layanan', 'Loket', 'Status', 'Recall', 'Requeue', 'Dibuat'],
      filtered.map((q) => [
        q.display_number,
        q.ticket_code,
        q.service_name,
        q.counter_name || '-',
        q.status,
        q.recall_count || 0,
        q.requeue_count || 0,
        q.created_at,
      ])
    )
    setNotice('Data antrean berhasil diekspor ke CSV.')
  }

  const waitingCount = queues.filter((q) => q.status === 'waiting').length
  const activeCount = queues.filter((q) => q.status === 'called' || q.status === 'serving').length
  const completedCount = queues.filter((q) => q.status === 'completed').length

  const filtered = queues.filter((q) => {
    const matchStatus = statusFilter === 'all' || q.status === statusFilter
    const matchService = serviceFilter === 'all' || q.service_id === serviceFilter
    const matchDate = !dateFilter || (q.queue_date || String(q.created_at || '').slice(0, 10)) === dateFilter
    return matchStatus && matchService && matchDate
  })

  const columns = [
    {
      key: 'display_number',
      label: 'Nomor / Kode',
      render: (row) => (
        <div>
          <strong className="table-ticket">{row.display_number}</strong>
          <span className="table-subtext">Kode: {row.ticket_code}</span>
        </div>
      ),
    },
    {
      key: 'guest_name',
      label: 'Pengunjung & Layanan',
      render: (row) => (
        <div>
          <strong>{row.guest_name || row.name}</strong>
          <span className="table-subtext">{row.service_name}</span>
        </div>
      ),
    },
    {
      key: 'counter_name',
      label: 'Loket',
      render: (row) => row.counter_name || <span className="muted-cell">-</span>,
    },
    {
      key: 'timestamps',
      label: 'Waktu & No-Show',
      render: (row) => {
        const timer =
          row.status === 'called'
            ? computeNoShowCountdown(row.called_at, noShowMinutes, nowMs)
            : null
        return (
          <div style={{ fontSize: 12 }}>
            {row.called_at && <div>Dipanggil: {formatTimeShort(row.called_at)}</div>}
            {row.started_at && <div>Mulai: {formatTimeShort(row.started_at)}</div>}
            {row.finished_at && <div>Selesai: {formatTimeShort(row.finished_at)}</div>}
            {timer && (
              <div
                className="tabular-nums"
                style={{
                  color: timer.expired ? 'var(--color-danger)' : 'var(--color-warning)',
                  fontWeight: 700,
                }}
              >
                <Clock3 size={11} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                {timer.expired ? 'Batas no-show habis' : `Tunggu: ${timer.label}`}
              </div>
            )}
            {!row.called_at && <span className="muted-cell">Menunggu</span>}
          </div>
        )
      },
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
          {row.status === 'called' && (
            <>
              <button
                type="button"
                className="table-action"
                onClick={() => handleRecall(row)}
                disabled={(row.recall_count || 0) >= 2}
                title="Panggil ulang (maks 2x)"
              >
                <RotateCcw size={13} /> Recall ({row.recall_count || 0}/2)
              </button>
              <button
                type="button"
                className="table-action table-action-green"
                onClick={() => handleStart(row)}
              >
                <Play size={13} /> Mulai
              </button>
              <button
                type="button"
                className="table-action table-action-red"
                onClick={() => setConfirmAction({ type: 'skip', row })}
              >
                <SkipForward size={13} /> Skip
              </button>
            </>
          )}
          {row.status === 'serving' && (
            <button
              type="button"
              className="table-action table-action-green"
              onClick={() => handleComplete(row)}
            >
              <Check size={13} /> Selesai
            </button>
          )}
          {row.status === 'skipped' && (row.requeue_count || 0) < 1 && (
            <button
              type="button"
              className="table-action"
              onClick={() => setConfirmAction({ type: 'requeue', row })}
            >
              <RefreshCw size={13} /> Requeue (1x)
            </button>
          )}
          <button
            type="button"
            className="table-action"
            onClick={() => setHistoryTarget(row)}
            aria-label={`Riwayat ${row.display_number}`}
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
        eyebrow="MANAJEMEN ANTREAN & LOKET"
        title="Kendali Counter & Antrean"
        description="Satu loket maksimal satu tiket aktif. Panggilan atomik, recall maks 2x, skip, dan requeue maks 1x."
        action={
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="select-control">
              <select
                aria-label="Pilih loket aktif"
                value={activeCounterId}
                onChange={(e) => setActiveCounterId(e.target.value)}
              >
                {counters.map((c) => (
                  <option key={c.id} value={c.id} disabled={!c.is_active}>
                    {c.code} — {c.name} {!c.is_active ? '(Nonaktif)' : ''}
                  </option>
                ))}
              </select>
            </div>
            <Button variant="primary" onClick={handleCallNext}>
              <Megaphone size={16} /> Panggil Berikutnya
            </Button>
            <Button variant="outline" onClick={() => setCounterModal(true)}>
              <Plus size={16} /> Kelola Loket
            </Button>
            <Button variant="outline" onClick={handleExportCsv}>
              <Download size={16} /> Export CSV
            </Button>
          </div>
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

      <div className="admin-queue-summary">
        <div>
          <span className="summary-icon">
            <UsersRound size={18} />
          </span>
          <span>
            <small>MENUNGGU</small>
            <strong>
              {waitingCount} <em>antrean</em>
            </strong>
          </span>
        </div>
        <div>
          <span className="summary-icon">
            <Megaphone size={18} />
          </span>
          <span>
            <small>DIPANGGIL / DILAYANI</small>
            <strong>
              {activeCount} <em>aktif</em>
            </strong>
          </span>
        </div>
        <div>
          <span className="summary-icon">
            <Check size={18} />
          </span>
          <span>
            <small>SELESAI HARI INI</small>
            <strong>
              {completedCount} <em>tiket</em>
            </strong>
          </span>
        </div>
      </div>

      <Card className="management-card">
        <div className="management-toolbar">
          <div>
            <span className="eyebrow">DAFTAR ANTREAN</span>
            <h2>Total {filtered.length} Tiket</h2>
          </div>
          <div className="toolbar-controls">
            <input
              type="date"
              aria-label="Filter tanggal antrean"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              style={{
                minHeight: 'var(--target-min)',
                border: 'var(--border-w) solid var(--color-ink)',
                borderRadius: 'var(--radius-sm)',
                padding: '0 var(--space-3)',
                fontSize: 'var(--text-meta)',
                background: 'var(--color-card)',
                color: 'var(--color-ink)',
              }}
            />
            <div className="select-control">
              <select
                aria-label="Filter layanan antrean"
                value={serviceFilter}
                onChange={(e) => setServiceFilter(e.target.value)}
              >
                <option value="all">Semua Layanan</option>
                <option value="pmb">Informasi PMB</option>
                <option value="tu">Tata Usaha</option>
                <option value="advising">Academic advising</option>
              </select>
            </div>
            <div className="select-control">
              <select
                aria-label="Filter status antrean"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Semua Status</option>
                <option value="waiting">Menunggu</option>
                <option value="called">Dipanggil</option>
                <option value="serving">Dilayani</option>
                <option value="completed">Selesai</option>
                <option value="skipped">Dilewati</option>
              </select>
            </div>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={filtered}
          emptyTitle="Belum ada antrean"
          emptyDescription="Belum ada tiket antrean yang sesuai dengan filter."
        />
      </Card>

      <ConfirmationDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => {
          if (confirmAction?.type === 'skip') handleSkip(confirmAction.row)
          if (confirmAction?.type === 'requeue') handleRequeue(confirmAction.row)
          setConfirmAction(null)
        }}
        title={
          confirmAction?.type === 'skip'
            ? `Lewati Tiket ${confirmAction?.row?.display_number}?`
            : `Masukkan Kembali ${confirmAction?.row?.display_number} ke Antrean?`
        }
        description={
          confirmAction?.type === 'skip'
            ? 'Tiket akan ditandai sebagai Dilewati (skipped). Pastikan batas tunggu no-show atau recall telah terpenuhi.'
            : 'Tiket akan dikembalikan ke akhir antrean (maksimal 1 kali requeue).'
        }
        confirmLabel={confirmAction?.type === 'skip' ? 'Ya, Lewati' : 'Ya, Requeue'}
        variant={confirmAction?.type === 'skip' ? 'danger' : 'primary'}
      />

      <Modal
        open={Boolean(historyTarget)}
        onClose={() => setHistoryTarget(null)}
        title={historyTarget ? `StatusHistory — ${historyTarget.display_number}` : ''}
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

      <Modal
        open={counterModal}
        onClose={() => setCounterModal(false)}
        title="Kelola Counter / Loket"
      >
        <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
          <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
            {counters.map((c) => (
              <div
                key={c.id}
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
                  <strong style={{ fontSize: 'var(--text-label)' }}>{c.code} — {c.name}</strong>
                  <div style={{ fontSize: 'var(--text-meta)', color: 'var(--color-ink-muted)' }}>
                    {c.location} · Layanan: {c.service_id.toUpperCase()}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={c.is_active ? 'outline' : 'secondary'}
                  onClick={() => handleToggleCounter(c)}
                >
                  {c.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                </Button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddCounter} style={{ display: 'grid', gap: 'var(--space-3)', borderTop: 'var(--border-w) solid var(--color-line)', paddingTop: 'var(--space-4)' }}>
            <strong style={{ fontSize: 14 }}>Tambah Loket Baru</strong>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 10 }}>
              <Input
                id="ctr-code"
                label="Kode"
                placeholder="L-04"
                value={counterForm.code}
                onChange={(e) => setCounterForm({ ...counterForm, code: e.target.value })}
                required
              />
              <Input
                id="ctr-name"
                label="Nama Loket"
                placeholder="Loket 4 — PMB"
                value={counterForm.name}
                onChange={(e) => setCounterForm({ ...counterForm, name: e.target.value })}
                required
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <Input
                id="ctr-loc"
                label="Lokasi"
                placeholder="Gedung A · Lt 1"
                value={counterForm.location}
                onChange={(e) => setCounterForm({ ...counterForm, location: e.target.value })}
              />
              <Select
                id="ctr-svc"
                label="Layanan"
                value={counterForm.service_id}
                onChange={(e) => setCounterForm({ ...counterForm, service_id: e.target.value })}
                options={[
                  { value: 'pmb', label: 'Informasi PMB' },
                  { value: 'tu', label: 'Tata Usaha' },
                  { value: 'advising', label: 'Academic advising' },
                ]}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button variant="outline" onClick={() => setCounterModal(false)}>
                Tutup
              </Button>
              <Button type="submit" variant="primary">
                Simpan Loket
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </>
  )
}
