import { CalendarDays, Check, Clock3, Download } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import SearchInput from '../../components/ui/SearchInput.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import { getAppointments } from '../../services/appointmentService.js'
import { downloadCsv } from '../../utils/csvExport.js'

export default function AppointmentManagement() {
  const [searchParams] = useSearchParams()
  const initialStatus = searchParams.get('status') || 'all'
  const [items] = useState(() => getAppointments())
  const [filter, setFilter] = useState(
    ['all', 'confirmed', 'completed', 'cancelled_by_student', 'cancelled_by_lecturer'].includes(initialStatus)
      ? initialStatus
      : 'all'
  )
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')

  const visible = items.filter((item) => {
    const matchStatus = filter === 'all' || item.status === filter
    const q = search.trim().toLowerCase()
    const matchSearch =
      !q ||
      (item.student_name || '').toLowerCase().includes(q) ||
      (item.lecturer_name || '').toLowerCase().includes(q) ||
      (item.topic || '').toLowerCase().includes(q)
    return matchStatus && matchSearch
  })

  function handleExportCsv() {
    downloadCsv(
      'smartcampus-appointments.csv',
      ['ID', 'Mahasiswa', 'NIM', 'Dosen', 'Tanggal', 'Jam', 'Topik', 'Status'],
      visible.map((a) => [
        a.id,
        a.student_name,
        a.nim,
        a.lecturer_name,
        a.date,
        a.time,
        a.topic,
        a.status,
      ])
    )
    setNotice('Data appointment berhasil diekspor ke CSV.')
  }

  const columns = [
    {
      key: 'student_name',
      label: 'Mahasiswa',
      render: (row) => (
        <div>
          <strong>{row.student_name}</strong>
          <span className="table-subtext">NIM {row.nim}</span>
        </div>
      ),
    },
    {
      key: 'topic',
      label: 'Topik',
      render: (row) => (
        <div>
          <strong>{row.topic}</strong>
          <span className="table-subtext">{row.id}</span>
        </div>
      ),
    },
    { key: 'lecturer_name', label: 'Dosen' },
    {
      key: 'date',
      label: 'Tanggal & Jam',
      render: (row) => (
        <div>
          <strong>{row.date}</strong>
          <span className="table-subtext">{row.time} WIB</span>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ]

  return (
    <>
      <PageHeader
        eyebrow="MANAJEMEN APPOINTMENT"
        title="Rekap Konsultasi Akademik"
        description="Pantau seluruh jadwal konsultasi mahasiswa dengan dosen lintas layanan dan ekspor ke CSV."
        action={
          <Button variant="outline" onClick={handleExportCsv}>
            <Download size={16} /> Export CSV
          </Button>
        }
      />

      {notice && (
        <div className="inline-success" role="status">
          <Check size={16} /> {notice}
        </div>
      )}

      <div className="admin-queue-summary appointment-summary">
        <div>
          <span className="summary-icon">
            <CalendarDays size={18} />
          </span>
          <span>
            <small>TOTAL APPOINTMENT</small>
            <strong>
              {items.length} <em>jadwal</em>
            </strong>
          </span>
        </div>
        <div>
          <span className="summary-icon">
            <Clock3 size={18} />
          </span>
          <span>
            <small>TERKONFIRMASI</small>
            <strong>
              {items.filter((i) => i.status === 'confirmed').length} <em>aktif</em>
            </strong>
          </span>
        </div>
        <div>
          <span className="summary-icon">
            <Check size={18} />
          </span>
          <span>
            <small>SELESAI</small>
            <strong>
              {items.filter((i) => i.status === 'completed').length} <em>sesi</em>
            </strong>
          </span>
        </div>
      </div>

      <Card className="management-card">
        <div className="management-toolbar">
          <div>
            <span className="eyebrow">DATA APPOINTMENT</span>
            <h2>Total {visible.length} Jadwal</h2>
          </div>
          <div className="toolbar-controls">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Cari mahasiswa, dosen, topik..."
              ariaLabel="Cari appointment"
            />
            <label className="select-control">
              <span className="sr-only">Filter status appointment</span>
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">Semua Status</option>
                <option value="confirmed">Dikonfirmasi</option>
                <option value="completed">Selesai</option>
                <option value="cancelled_by_student">Dibatalkan Mahasiswa</option>
                <option value="cancelled_by_lecturer">Dibatalkan Dosen</option>
              </select>
            </label>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={visible}
          emptyTitle="Tidak ada appointment"
          emptyDescription="Belum ada jadwal yang sesuai dengan filter."
        />
      </Card>
    </>
  )
}
