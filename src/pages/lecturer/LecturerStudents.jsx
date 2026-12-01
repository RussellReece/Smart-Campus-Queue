import { useState } from 'react'
import { Eye, Mail } from 'lucide-react'
import { KalenderIllustration } from '../../assets/illustrations/Illustrations.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import Modal from '../../components/ui/Modal.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import SearchInput from '../../components/ui/SearchInput.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'

const studentsData = [
  {
    id: 'STU-001',
    name: 'Andi Pratama',
    nim: '2023010012',
    program: 'Informatika',
    semester: 5,
    email: 'andi.pratama@smartcampus.test',
    status: 'confirmed',
    history: [
      { id: 'AP-201', date: '18 Nov 2026', topic: 'Perencanaan mata kuliah', status: 'confirmed' },
      { id: 'AP-180', date: '02 Nov 2026', topic: 'Evaluasi UTS', status: 'completed' },
    ],
  },
  {
    id: 'STU-002',
    name: 'Siti Rahma',
    nim: '2022010045',
    program: 'Sistem Informasi',
    semester: 7,
    email: 'siti.rahma@smartcampus.test',
    status: 'confirmed',
    history: [
      { id: 'AP-202', date: '18 Nov 2026', topic: 'Konsultasi bab 3 tugas akhir', status: 'confirmed' },
      { id: 'AP-175', date: '28 Okt 2026', topic: 'Pengajuan judul skripsi', status: 'completed' },
    ],
  },
  {
    id: 'STU-003',
    name: 'Bima Wijaya',
    nim: '2023010089',
    program: 'Informatika',
    semester: 5,
    email: 'bima.wijaya@smartcampus.test',
    status: 'confirmed',
    history: [
      { id: 'AP-203', date: '19 Nov 2026', topic: 'Review proposal proyek perangkat lunak', status: 'confirmed' },
    ],
  },
  {
    id: 'STU-004',
    name: 'Nadia Kusuma',
    nim: '2021010033',
    program: 'Informatika',
    semester: 9,
    email: 'nadia.kusuma@smartcampus.test',
    status: 'completed',
    history: [
      { id: 'AP-204', date: '14 Nov 2026', topic: 'Persiapan sidang skripsi', status: 'completed' },
    ],
  },
]

export default function LecturerStudents() {
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [selectedStudent, setSelectedStudent] = useState(null)

  function handleRetry() {
    setLoading(true)
    setLoadError('')
    setLoading(false)
  }

  const filtered = studentsData.filter((s) => {
    const q = search.trim().toLowerCase()
    return (
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.nim.toLowerCase().includes(q) ||
      s.program.toLowerCase().includes(q)
    )
  })

  const columns = [
    {
      key: 'name',
      label: 'Mahasiswa',
      render: (row) => (
        <div>
          <strong>{row.name}</strong>
          <span className="table-subtext">NIM {row.nim}</span>
        </div>
      ),
    },
    {
      key: 'program',
      label: 'Program Studi',
      render: (row) => row.program,
    },
    {
      key: 'semester',
      label: 'Semester',
      numeric: true,
    },
    {
      key: 'sessions',
      label: 'Total Sesi',
      numeric: true,
      render: (row) => row.history.length,
    },
    {
      key: 'email',
      label: 'Kontak',
      render: (row) => (
        <span className="inline-contact-cell">
          <Mail size={13} aria-hidden="true" /> {row.email}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status Terakhir',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Riwayat',
      render: (row) => (
        <Button size="sm" variant="outline" onClick={() => setSelectedStudent(row)}>
          <Eye size={14} /> Detail ({row.history.length})
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        eyebrow="MAHASISWA BIMBINGAN"
        title="Daftar Mahasiswa Bimbingan"
        description="Pantau data mahasiswa perwalian dan riwayat konsultasi akademik."
        action={
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari nama, NIM, atau prodi..."
            ariaLabel="Cari mahasiswa bimbingan"
          />
        }
      />

      <Card className="management-card">
        <div className="management-toolbar">
          <div>
            <span className="eyebrow">PERWALIAN AKTIF</span>
            <h2>Total {filtered.length} Mahasiswa</h2>
          </div>
        </div>
        <DataTable
          ariaLabel="Tabel mahasiswa bimbingan, dapat digeser horizontal"
          columns={columns}
          data={filtered}
          loading={loading}
          error={loadError}
          onRetry={handleRetry}
          emptyIllustration={<KalenderIllustration />}
          emptyTitle="Mahasiswa tidak ditemukan"
          emptyDescription="Coba ubah kata kunci pencarian Anda."
          footer={
            <>
              <span>
                Menampilkan {filtered.length} dari {studentsData.length} mahasiswa
              </span>
              <span>Semester Ganjil 2026/2027</span>
            </>
          }
        />
      </Card>

      <Modal
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent ? `Riwayat Bimbingan — ${selectedStudent.name}` : ''}
      >
        {selectedStudent && (
          <div className="modal-form-stack">
            <div className="modal-meta-copy">
              NIM {selectedStudent.nim} · {selectedStudent.program} (Semester{' '}
              {selectedStudent.semester})
            </div>
            <div className="history-modal-list">
              {selectedStudent.history.map((item) => (
                <div key={item.id} className="history-modal-item">
                  <div>
                    <strong>{item.topic}</strong>
                    <div className="history-modal-note">{item.date}</div>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
