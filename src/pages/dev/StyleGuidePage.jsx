import { Menu, MoreHorizontal } from 'lucide-react'
import { useRef, useState } from 'react'
import {
  KalenderIllustration,
  LoketIllustration,
  SuratIllustration,
} from '../../assets/illustrations/Illustrations.jsx'
import { NAV_ICONS } from '../../components/Sidebar.jsx'
import BoardPanggil from '../../components/ui/BoardPanggil.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import ConfirmationDialog from '../../components/ui/ConfirmationDialog.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Field from '../../components/ui/Field.jsx'
import LoadingState from '../../components/ui/LoadingState.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Sheet from '../../components/ui/Sheet.jsx'
import SlotChip from '../../components/ui/SlotChip.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import Stepper from '../../components/ui/Stepper.jsx'
import TicketCard from '../../components/ui/TicketCard.jsx'
import Timeline from '../../components/ui/Timeline.jsx'
import Toast from '../../components/ui/Toast.jsx'
import { ROLE_NAVIGATION } from '../../constants/navigation.js'
import { QUEUE_STATUS } from '../../constants/status.js'

const boardSample = [
  { id: '1', loket: 'Loket 1', service: 'Informasi PMB', number: 'P-011', status: 'serving' },
  { id: '2', loket: 'Loket 2', service: 'Informasi PMB', number: 'P-012', status: 'called' },
  { id: '3', loket: 'Loket 3', service: 'Tata Usaha', number: 'T-030', status: 'waiting' },
]

export default function StyleGuidePage() {
  const [selectedSlot, setSelectedSlot] = useState('08:00')
  const [codeVal, setCodeVal] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState('')
  const [simRole, setSimRole] = useState('student')
  const [simDevice, setSimDevice] = useState('mobile')
  const sheetBtnRef = useRef(null)

  const codeError =
    codeVal.length > 0 && codeVal.length < 8
      ? `Kode lacak 8 karakter, baru ${codeVal.length}. Periksa kode di tiket, bukan nomor seperti P-012.`
      : ''

  const currentRoleCfg = ROLE_NAVIGATION[simRole]
  const bottomMenus = currentRoleCfg.menus.filter((m) => m.inBottomNav !== false).slice(0, 4)
  const isAdminSim = currentRoleCfg.sheetTrigger === 'bottom-more'

  return (
    <main className="public-page section-shell" style={{ display: 'grid', gap: 'var(--space-8)' }}>
      <PageHeader
        eyebrow="DEV ONLY · STYLE GUIDE v2.1"
        title="Papan Panggil — Fondasi & Komponen UI"
        description="Halaman pratinjau komponen dan simulator tata letak perangkat (hanya tersedia di mode development)."
      />

      <Card>
        <h2>1. StatusBadge (Peta Status)</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', marginTop: 'var(--space-3)' }}>
          {Object.keys(QUEUE_STATUS).map((s) => (
            <StatusBadge key={s} status={s} />
          ))}
        </div>
      </Card>

      <Card>
        <h2>2. Button Variants & States</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', marginTop: 'var(--space-3)' }}>
          <Button variant="primary">Primary Cobalt</Button>
          <Button variant="teal">Teal TU</Button>
          <Button variant="call">Call Kuning</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="primary" loading>
            Memproses…
          </Button>
          <Button variant="primary" disabled>
            Disabled
          </Button>
        </div>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 'var(--space-5)' }}>
        <TicketCard
          displayNumber="P-012"
          ticketCode="K7QM2XD9"
          serviceId="pmb"
          serviceName="Informasi PMB"
          location="Pusat layanan informasi kampus"
          status="called"
          loket="Loket 2"
        />
        <TicketCard
          displayNumber="T-031"
          ticketCode="M3HW8RPA"
          serviceId="tu"
          serviceName="Tata Usaha"
          location="Gedung administrasi · Lantai 1"
          status="waiting"
          waitingAhead={4}
        />
      </div>

      <BoardPanggil items={boardSample} highlightIndex={1} />

      <Card>
        <h2>3. Simulator Pola Navigasi Perangkat & Peran (Bagian D)</h2>
        <p style={{ color: 'var(--color-ink-muted)', fontSize: 'var(--text-label)', margin: 'var(--space-2) 0 var(--space-4)' }}>
          Pilih peran dan ukuran perangkat untuk memeriksa pola navigasi tunggal dari <code>src/constants/navigation.js</code>.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
          <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }} role="group" aria-label="Pilih Peran">
            {Object.entries(ROLE_NAVIGATION).map(([key, cfg]) => (
              <Button
                key={key}
                variant={simRole === key ? 'dark' : 'outline'}
                size="sm"
                onClick={() => setSimRole(key)}
              >
                {cfg.roleLabel} ({cfg.menus.length} rute)
              </Button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }} role="group" aria-label="Pilih Perangkat">
            {[
              { id: 'mobile', label: 'Ponsel (< 640px)' },
              { id: 'tablet', label: 'Tablet Rail (64px)' },
              { id: 'desktop', label: 'Desktop Sidebar (240px)' },
            ].map((d) => (
              <Button
                key={d.id}
                variant={simDevice === d.id ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setSimDevice(d.id)}
              >
                {d.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="scroll" tabIndex={0} role="region" aria-label="Pratinjau simulator perangkat" style={{ padding: 'var(--space-4)', background: 'var(--color-sunk)', borderRadius: 'var(--radius-md)', border: 'var(--border-w) solid var(--color-ink)' }}>
          {simDevice === 'mobile' && (
            <div style={{ width: 'min(360px, 100%)', border: 'var(--border-w) solid var(--color-ink)', background: 'var(--color-paper)', boxShadow: 'var(--shadow-hard)', display: 'grid', gridTemplateRows: 'auto 1fr auto' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-2) var(--space-3)', background: 'var(--color-card)', borderBottom: 'var(--border-w) solid var(--color-ink)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  {!isAdminSim && (
                    <span className="icon-button" aria-label="Burger Menu Akun" title="Burger pembuka Sheet Akun">
                      <Menu size={18} />
                    </span>
                  )}
                  <strong style={{ fontSize: 'var(--text-label)' }}>{currentRoleCfg.title}</strong>
                </div>
                <span style={{ fontSize: 'var(--text-meta)', color: 'var(--color-ink-muted)' }}>
                  {isAdminSim ? 'Tanpa burger topbar' : 'Burger → Sheet Akun'}
                </span>
              </div>

              <div style={{ padding: 'var(--space-4)', fontSize: 'var(--text-meta)', color: 'var(--color-ink-muted)' }}>
                Konten utama memiliki padding bawah + <code>safe-area-inset-bottom</code>.
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', background: 'var(--color-card)', borderTop: 'var(--border-w) solid var(--color-ink)' }}>
                {bottomMenus.map((m, idx) => {
                  const Icon = NAV_ICONS[m.icon]
                  return (
                    <div
                      key={m.path}
                      style={{
                        minHeight: 'var(--space-14)',
                        display: 'grid',
                        justifyItems: 'center',
                        alignContent: 'center',
                        gap: 'var(--space-1)',
                        fontSize: 'var(--text-meta)',
                        fontWeight: 700,
                        background: idx === 0 ? 'var(--color-ink)' : 'transparent',
                        color: idx === 0 ? 'var(--color-paper)' : 'var(--color-ink)',
                      }}
                    >
                      {Icon && <Icon size={18} />}
                      <span>{m.shortLabel}</span>
                    </div>
                  )
                })}
                {isAdminSim && (
                  <div
                    style={{
                      minHeight: 'var(--space-14)',
                      display: 'grid',
                      justifyItems: 'center',
                      alignContent: 'center',
                      gap: 'var(--space-1)',
                      fontSize: 'var(--text-meta)',
                      fontWeight: 700,
                    }}
                  >
                    <MoreHorizontal size={18} />
                    <span>Lainnya (7)</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {simDevice !== 'mobile' && (
            <div style={{ display: 'grid', gridTemplateColumns: simDevice === 'tablet' ? '64px 1fr' : '240px 1fr', minWidth: simDevice === 'tablet' ? '520px' : '680px', border: 'var(--border-w) solid var(--color-ink)', background: 'var(--color-paper)', boxShadow: 'var(--shadow-hard)' }}>
              <div style={{ background: 'var(--color-card)', borderRight: 'var(--border-w) solid var(--color-ink)', padding: 'var(--space-3)', display: 'grid', gap: 'var(--space-1)', justifyItems: simDevice === 'tablet' ? 'center' : 'stretch' }}>
                {currentRoleCfg.menus.map((m, idx) => {
                  const Icon = NAV_ICONS[m.icon]
                  return (
                    <div
                      key={m.path}
                      title={m.label}
                      aria-label={m.label}
                      style={{
                        minHeight: 'var(--target-min)',
                        width: simDevice === 'tablet' ? 'var(--target-min)' : '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: simDevice === 'tablet' ? 'center' : 'flex-start',
                        gap: 'var(--space-2)',
                        padding: simDevice === 'tablet' ? 0 : '0 var(--space-3)',
                        borderRadius: 'var(--radius-sm)',
                        background: idx === 0 ? 'var(--color-ink)' : 'transparent',
                        color: idx === 0 ? 'var(--color-paper)' : 'var(--color-ink)',
                        fontSize: 'var(--text-label)',
                        fontWeight: 600,
                      }}
                    >
                      {Icon && <Icon size={18} />}
                      {simDevice === 'desktop' && <span>{m.label}</span>}
                    </div>
                  )
                })}
              </div>
              <div style={{ padding: 'var(--space-5)' }}>
                <strong>{currentRoleCfg.title}</strong>
                <p style={{ fontSize: 'var(--text-label)', color: 'var(--color-ink-muted)', marginTop: 'var(--space-2)' }}>
                  {simDevice === 'tablet'
                    ? 'Icon rail 64px: setiap item memiliki aria-label dan title.'
                    : 'Sidebar penuh 240px: menampilkan label lengkap, tautan Kembali ke beranda, dan tombol Keluar (danger sekunder).'}
                </p>
              </div>
            </div>
          )}
        </div>
      </Card>

      <Card>
        <h2>4. SlotChip & Form Field</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', margin: 'var(--space-3) 0 var(--space-5)' }}>
          <SlotChip
            label="08:00"
            status="available"
            selected={selectedSlot === '08:00'}
            onClick={() => setSelectedSlot('08:00')}
          />
          <SlotChip
            label="09:00"
            status="available"
            selected={selectedSlot === '09:00'}
            onClick={() => setSelectedSlot('09:00')}
          />
          <SlotChip label="10:00" status="booked" reason="dipesan" />
          <SlotChip label="11:00" status="blocked" reason="dosen rapat" />
          <SlotChip label="07:00" status="past" />
        </div>

        <div style={{ maxWidth: '400px' }}>
          <Field
            id="sg-code"
            label="Kode Lacak"
            hint="Masukkan 8 karakter kode lacak dari tiket Anda."
            error={codeError}
          >
            <input
              id="sg-code"
              value={codeVal}
              maxLength={8}
              placeholder="Contoh: K7QM2XD9"
              aria-describedby={codeError ? 'sg-code-error' : 'sg-code-hint'}
              onChange={(e) => setCodeVal(e.target.value.toUpperCase())}
            />
          </Field>
        </div>
      </Card>

      <Card>
        <h2>5. Stepper, Timeline & DataTable</h2>
        <Stepper steps={['Layanan', 'Data', 'Tiket']} current={1} />
        <Timeline
          progressRatio={0.6}
          items={[
            { status: 'waiting', note: 'Tiket dibuat', time: '08:10', done: true },
            { status: 'called', note: 'Dipanggil ke Loket 2', time: '08:18', active: true },
            { status: 'serving', note: 'Menunggu hadir di loket' },
          ]}
        />
        <div style={{ marginTop: 'var(--space-5)' }}>
          <DataTable
            columns={[
              { key: 'number', label: 'Nomor' },
              { key: 'loket', label: 'Loket' },
              { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            ]}
            data={boardSample}
          />
        </div>
      </Card>

      <Card>
        <h2>6. States, Dialog, Sheet, Toast & Ilustrasi</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', margin: 'var(--space-3) 0 var(--space-5)' }}>
          <Button variant="outline" onClick={() => setDialogOpen(true)}>
            Buka ConfirmationDialog
          </Button>
          <Button ref={sheetBtnRef} variant="outline" onClick={() => setSheetOpen(true)}>
            Buka Sheet (Focus Trap)
          </Button>
          <Button variant="primary" onClick={() => setToastMsg('Antrean diambil')}>
            Tampilkan Toast
          </Button>
        </div>
        <LoadingState lines={3} />
        <EmptyState
          illustration={<KalenderIllustration />}
          title="Availability dosen kosong"
          description="Tambahkan aturan mingguan untuk mulai menerima bimbingan."
        />
        <ErrorState
          illustration={<SuratIllustration />}
          title="Gagal memuat pengajuan surat"
          onRetry={() => setToastMsg('Mencoba memuat ulang…')}
        />
        <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap', justifyContent: 'center', marginTop: 'var(--space-3)' }}>
          <LoketIllustration />
          <KalenderIllustration />
          <SuratIllustration />
        </div>
      </Card>

      <ConfirmationDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onConfirm={() => {
          setDialogOpen(false)
          setToastMsg('Tindakan dikonfirmasi')
        }}
        title="Konfirmasi Contoh"
        description="Dialog ini menggunakan gaya outline 2px dan hard shadow."
      />

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Menu Sheet"
        returnFocusRef={sheetBtnRef}
      >
        <Button variant="outline" onClick={() => setSheetOpen(false)}>
          Item Fokus 1
        </Button>
        <Button variant="primary" onClick={() => setSheetOpen(false)}>
          Item Fokus 2
        </Button>
      </Sheet>

      <Toast message={toastMsg} onClose={() => setToastMsg('')} />
    </main>
  )
}
