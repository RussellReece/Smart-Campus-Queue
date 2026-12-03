import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, FileText, RefreshCw, Ticket } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { SuratIllustration } from '../../assets/illustrations/Illustrations.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Field from '../../components/ui/Field.jsx'
import LoadingState from '../../components/ui/LoadingState.jsx'
import Modal from '../../components/ui/Modal.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import Timeline from '../../components/ui/Timeline.jsx'
import usePolling from '../../hooks/usePolling.js'
import {
  cancelLetterByStudent,
  createLetter,
  getLetters,
  resubmitLetter,
} from '../../services/letterService.js'
import { formatTimeShort } from '../../utils/clock.js'

const letterTypes = [
  'Surat Keterangan Aktif Kuliah',
  'Surat Pengantar Magang',
  'Transkrip Nilai Sementara',
  'Surat Keterangan Bebas Pustaka',
]

export default function LetterRequests() {
  const location = useLocation()
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [letters, setLetters] = useState(() => {
    try {
      return getLetters()
    } catch {
      return []
    }
  })
  const [type, setType] = useState(letterTypes[0])
  const [purpose, setPurpose] = useState('')
  const [purposeError, setPurposeError] = useState('')
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')
  const [liveAnnouncement, setLiveAnnouncement] = useState('')
  const [revisionTarget, setRevisionTarget] = useState(null)
  const [revisionPurpose, setRevisionPurpose] = useState('')
  const [revisionError, setRevisionError] = useState('')
  const revisionTextareaRef = useRef(null)

  const syncLetters = useCallback(() => {
    try {
      setLetters(getLetters())
    } catch {
      // Abaikan kegagalan sinkronisasi latar belakang
    }
  }, [])

  usePolling(syncLetters, 10000, true, { syncStorageWhenHidden: true })

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (params.get('aksi') !== 'kirim-ulang') return

    const freshLetters = getLetters()
    setLetters(freshLetters)
    const requestedId = params.get('surat')
    const target = requestedId
      ? freshLetters.find((item) => item.id === requestedId)
      : freshLetters.find((item) => item.status === 'revision')

    if (target && target.status === 'revision') {
      setActionError('')
      setRevisionTarget(target)
      setRevisionPurpose(target.purpose || '')
      setRevisionError('')
      setLiveAnnouncement(`Formulir kirim ulang untuk surat ${target.id} dibuka.`)
    } else {
      setRevisionTarget(null)
      const msg = requestedId
        ? `Surat ${requestedId} ini tidak lagi perlu direvisi.`
        : 'Surat ini tidak lagi perlu direvisi.'
      setActionError(msg)
      setLiveAnnouncement(msg)
    }
  }, [location.key, location.search])

  useEffect(() => {
    if (revisionTarget && revisionTextareaRef.current) {
      revisionTextareaRef.current.focus()
    }
  }, [revisionTarget])

  function reload() {
    setLoading(true)
    setLoadError('')
    try {
      setLetters(getLetters())
    } catch {
      setLoadError('Gagal memuat daftar pengajuan surat Anda.')
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    setPurposeError('')
    setActionError('')
    if (!purpose.trim()) {
      setPurposeError('Keperluan pengajuan surat wajib diisi.')
      return
    }
    const res = createLetter({ type, purpose })
    if (!res.ok) {
      setActionError(res.message || 'Gagal mengajukan surat. Silakan coba lagi.')
      return
    }
    reload()
    setPurpose('')
    setNotice(`Permintaan surat ${res.data.id} berhasil diajukan.`)
  }

  function openRevision(item) {
    setRevisionTarget(item)
    setRevisionPurpose(item.purpose)
    setRevisionError('')
  }

  function handleResubmit(e) {
    e.preventDefault()
    setRevisionError('')
    if (!revisionTarget || !revisionPurpose.trim()) {
      setRevisionError('Keterangan revisi wajib diisi sebelum mengirim ulang.')
      return
    }
    const res = resubmitLetter(revisionTarget.id, revisionPurpose)
    if (res && !res.ok) {
      setRevisionError(res.message || 'Gagal mengirim ulang surat.')
      return
    }
    reload()
    setNotice(`Surat ${revisionTarget.id} berhasil dikirim ulang.`)
    setRevisionTarget(null)
  }

  function handleCancel(id) {
    setActionError('')
    const res = cancelLetterByStudent(id)
    if (res && !res.ok) {
      setActionError(res.message || 'Gagal membatalkan surat.')
      return
    }
    reload()
    setNotice(`Permintaan surat ${id} dibatalkan.`)
  }

  return (
    <>
      <PageHeader
        eyebrow="LAYANAN SURAT"
        title="Permintaan Surat Akademik"
        description="Ajukan surat keterangan, pantau riwayat status, kirim ulang revisi, atau ambil antrean Tata Usaha."
      />

      <div className="sr-only" role="status" aria-live="polite">
        {liveAnnouncement}
      </div>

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

      <Card className="letter-form">
        <div className="form-section-title">
          <span className="form-step">01</span>
          <div>
            <h2>Ajukan Surat Baru</h2>
            <p>Pilih jenis surat dan jelaskan keperluan pengajuan Anda.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <Field
              id="letter-type-select"
              label="Jenis Surat"
              hint="Pilih dokumen akademik yang ingin diajukan."
            >
              <select
                id="letter-type-select"
                value={type}
                onChange={(e) => setType(e.target.value)}
                aria-describedby="letter-type-select-hint"
              >
                {letterTypes.map((lt) => (
                  <option key={lt} value={lt}>
                    {lt}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              id="letter-purpose-input"
              label="Keperluan / Keterangan *"
              hint="Sebutkan tujuan surat secara jelas agar mudah diverifikasi Admin."
              error={purposeError}
            >
              <input
                id="letter-purpose-input"
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="Contoh: Pengajuan beasiswa semester ganjil"
                aria-invalid={Boolean(purposeError)}
                aria-describedby={
                  purposeError ? 'letter-purpose-input-error' : 'letter-purpose-input-hint'
                }
                required
              />
            </Field>
          </div>
          <div className="form-submit-row">
            <span>Status awal pengajuan adalah Diajukan (submitted).</span>
            <Button type="submit" variant="primary">
              Ajukan Surat
            </Button>
          </div>
        </form>
      </Card>

      <Card className="letter-list-card">
        <div className="card-heading">
          <div>
            <span className="eyebrow">RIWAYAT PENGAJUAN</span>
            <h2>Daftar Surat Anda</h2>
          </div>
          <span className="history-count tabular-nums">{letters.length} pengajuan</span>
        </div>

        {loading ? (
          <LoadingState lines={4} />
        ) : loadError ? (
          <ErrorState
            illustration={<SuratIllustration />}
            title="Gagal memuat daftar surat"
            description={loadError}
            onRetry={reload}
          />
        ) : letters.length === 0 ? (
          <EmptyState
            illustration={<SuratIllustration />}
            title="Belum ada pengajuan surat"
            description="Isi formulir di atas untuk mengajukan surat keterangan aktif kuliah."
          />
        ) : (
          <div className="letter-items-stack">
            {letters.map((item) => {
              const historyItems = (item.status_history || []).map((h, idx, arr) => ({
                status: h.status,
                note: h.note,
                time: formatTimeShort(h.at),
                active:
                  idx === arr.length - 1 &&
                  item.status !== 'completed' &&
                  item.status !== 'rejected' &&
                  item.status !== 'cancelled_by_student',
                done: idx < arr.length - 1 || item.status === 'completed',
              }))

              return (
                <article className="letter-card-item" key={item.id}>
                  <div className="letter-row-top">
                    <span className="letter-file-icon" aria-hidden="true">
                      <FileText size={16} />
                    </span>
                    <div className="letter-row-copy">
                      <strong>
                        {item.type} ({item.id})
                      </strong>
                      <span>{item.purpose}</span>
                    </div>
                    <div className="letter-row-actions">
                      <StatusBadge status={item.status} />
                      {item.status === 'ready_for_pickup' && (
                        <Link
                          className="button button-sm button-teal"
                          to={`/queue?service=tu&ref=${item.id}`}
                        >
                          <Ticket size={14} /> Ambil antrean Tata Usaha
                        </Link>
                      )}
                      {item.status === 'revision' && (
                        <Button size="sm" variant="primary" onClick={() => openRevision(item)}>
                          <RefreshCw size={14} /> Kirim Ulang
                        </Button>
                      )}
                      {(item.status === 'submitted' || item.status === 'revision') && (
                        <Button size="sm" variant="outline" onClick={() => handleCancel(item.id)}>
                          Batalkan
                        </Button>
                      )}
                    </div>
                  </div>

                  {item.note && (
                    <div
                      className={`letter-admin-note${item.status === 'revision' ? ' is-revision' : ''}`}
                      role={item.status === 'revision' ? 'status' : undefined}
                    >
                      <strong>
                        {item.status === 'revision' ? 'Catatan Revisi Admin:' : 'Catatan Admin:'}
                      </strong>{' '}
                      {item.note}
                    </div>
                  )}

                  {historyItems.length > 0 && (
                    <div className="letter-timeline-wrap">
                      <Timeline items={historyItems} />
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </Card>

      <Modal
        open={Boolean(revisionTarget)}
        onClose={() => setRevisionTarget(null)}
        title={`Kirim Ulang Revisi — ${revisionTarget?.id}`}
      >
        <form onSubmit={handleResubmit} className="modal-form-stack" noValidate>
          {revisionTarget?.note && (
            <div className="letter-admin-note is-revision">
              <strong>Catatan Revisi Admin:</strong> {revisionTarget.note}
            </div>
          )}
          <Field
            id="revision-purpose"
            label="Perbarui Keterangan / Keperluan *"
            hint="Lengkapi keterangan sesuai catatan revisi Admin."
            error={revisionError}
          >
            <textarea
              id="revision-purpose"
              ref={revisionTextareaRef}
              value={revisionPurpose}
              onChange={(e) => setRevisionPurpose(e.target.value)}
              aria-invalid={Boolean(revisionError)}
              aria-describedby={
                revisionError ? 'revision-purpose-error' : 'revision-purpose-hint'
              }
              required
            />
          </Field>
          <div className="modal-actions-end">
            <Button variant="outline" onClick={() => setRevisionTarget(null)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              Kirim Ulang Surat
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
