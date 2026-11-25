import { useState } from 'react'
import { Check, FileText, RefreshCw, Ticket } from 'lucide-react'
import { Link } from 'react-router'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import Modal from '../../components/ui/Modal.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import Textarea from '../../components/ui/Textarea.jsx'
import {
  cancelLetterByStudent,
  createLetter,
  getLetters,
  resubmitLetter,
} from '../../services/letterService.js'

const letterTypes = [
  'Surat Keterangan Aktif Kuliah',
  'Surat Pengantar Magang',
  'Transkrip Nilai Sementara',
  'Surat Keterangan Bebas Pustaka',
]

export default function LetterRequests() {
  const [letters, setLetters] = useState(() => getLetters())
  const [type, setType] = useState(letterTypes[0])
  const [purpose, setPurpose] = useState('')
  const [notice, setNotice] = useState('')
  const [revisionTarget, setRevisionTarget] = useState(null)
  const [revisionPurpose, setRevisionPurpose] = useState('')

  function reload() {
    setLetters(getLetters())
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!purpose.trim()) return
    const res = createLetter({ type, purpose })
    if (!res.ok) return
    reload()
    setPurpose('')
    setNotice(`Permintaan surat ${res.data.id} berhasil diajukan.`)
  }

  function openRevision(item) {
    setRevisionTarget(item)
    setRevisionPurpose(item.purpose)
  }

  function handleResubmit(e) {
    e.preventDefault()
    if (!revisionTarget || !revisionPurpose.trim()) return
    resubmitLetter(revisionTarget.id, revisionPurpose)
    reload()
    setNotice(`Surat ${revisionTarget.id} berhasil dikirim ulang.`)
    setRevisionTarget(null)
  }

  function handleCancel(id) {
    cancelLetterByStudent(id)
    reload()
    setNotice(`Permintaan surat ${id} dibatalkan.`)
  }

  return (
    <>
      <PageHeader
        eyebrow="LAYANAN SURAT"
        title="Permintaan Surat Akademik"
        description="Ajukan surat keterangan, pantau status, kirim ulang revisi, atau ambil antrean Tata Usaha."
      />

      {notice && (
        <div className="inline-success" role="status">
          <Check size={16} /> {notice}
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

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="field-label">
              <span>Jenis Surat</span>
              <select value={type} onChange={(e) => setType(e.target.value)}>
                {letterTypes.map((lt) => (
                  <option key={lt} value={lt}>
                    {lt}
                  </option>
                ))}
              </select>
            </label>
            <label className="field-label">
              <span>Keperluan / Keterangan</span>
              <input
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="Contoh: Pengajuan beasiswa semester ganjil"
                required
              />
            </label>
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
          <span className="history-count">{letters.length} pengajuan</span>
        </div>

        {letters.map((item) => (
          <div className="letter-row" key={item.id}>
            <span className="letter-file-icon">
              <FileText size={16} />
            </span>
            <div className="letter-row-copy">
              <strong>
                {item.type} ({item.id})
              </strong>
              <span>{item.purpose}</span>
              {item.note && (
                <span style={{ color: 'var(--color-warning)' }}>
                  Catatan: {item.note}
                </span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <StatusBadge status={item.status} showIcon />
              {item.status === 'ready_for_pickup' && (
                <Link
                  className="button button-sm button-primary"
                  to={`/queue?service=tu&ref=${item.id}`}
                >
                  <Ticket size={14} /> Ambil antrean Tata Usaha
                </Link>
              )}
              {item.status === 'revision' && (
                <Button size="sm" variant="secondary" onClick={() => openRevision(item)}>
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
        ))}
      </Card>

      <Modal
        open={Boolean(revisionTarget)}
        onClose={() => setRevisionTarget(null)}
        title={`Kirim Ulang Revisi — ${revisionTarget?.id}`}
      >
        <form onSubmit={handleResubmit} style={{ display: 'grid', gap: 14 }}>
          <Textarea
            id="revision-purpose"
            label="Perbarui Keterangan / Keperluan"
            value={revisionPurpose}
            onChange={(e) => setRevisionPurpose(e.target.value)}
            required
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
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
