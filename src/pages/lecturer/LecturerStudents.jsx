import { useState } from 'react'
import { Eye, Mail } from 'lucide-react'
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
    status: 'Aktif',
    history: [
      { id: 'AP-201', date: '18 Nov 2026', topic: 'Perencanaan mata kuliah', status: 'Confirmed' },
      { id: 'AP-180', date: '02 Nov 2026', topic: 'Evaluasi UTS', status: 'Completed' },
    ],
  },
  {
    id: 'STU-002',
    name: 'Siti Rahma',
    nim: '2022010045',
    program: 'Sistem Informasi',
    semester: 7,
    email: 'siti.rahma@smartcampus.test',
    status: 'Aktif',
    history: [
      { id: 'AP-202', date: '18 Nov 2026', topic: 'Konsultasi bab 3 tugas akhir', status: 'Pending' },
      { id: 'AP-175', date: '28 Okt 2026', topic: 'Pengajuan judul skripsi', status: 'Completed' },
    ],
  },
  {
    id: 'STU-003',
    name: 'Bima Wijaya',
    nim: '2023010089',
    program: 'Informatika',
    semester: 5,
    email: 'bima.wijaya@smartcampus.test',
    status: 'Aktif',
    history: [
      { id: 'AP-203', date: '19 Nov 2026', topic: 'Review proposal proyek perangkat lunak', status: 'Pending' },
    ],
  },
  {
    id: 'STU-004',
    name: 'Nadia Kusuma',
    nim: '2021010033',
    program: 'Informatika',
    semester: 9,
    email: 'nadia.kusuma@smartcampus.test',
    status: 'Aktif',
    history: [
      { id: 'AP-204', date: '14 Nov 2026', topic: 'Persiapan sidang skripsi', status: 'Completed' },
    ],
  },
]

export default function LecturerStudents() {
  const [search, setSearch] = useState('')
  const [selectedStudent, setSelectedStudent] = useState(null)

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
      render: (row) => (
        <div>
          <span>{row.program}</span>
          <span className="table-subtext">Semester {row.semester}</span>
        </div>
      ),
    },
    {
      key: 'email',
      label: 'Kontak',
      render: (row) => (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Mail size={13} /> {row.email}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Riwayat',
      render: (row) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => setSelectedStudent(row)}
        >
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
          columns={columns}
          data={filtered}
          emptyTitle="Mahasiswa tidak ditemukan"
          emptyDescription="Coba ubah kata kunci pencarian Anda."
          footer={
            <>
              <span>Menampilkan {filtered.length} dari {studentsData.length} mahasiswa</span>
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
          <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
            <div style={{ fontSize: 'var(--text-label)', color: 'var(--color-ink-muted)' }}>
              NIM {selectedStudent.nim} • {selectedStudent.program} (Semester {selectedStudent.semester})
            </div>
            <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
              {selectedStudent.history.map((item) => (
                <div
                  key={item.id}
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
                    <strong style={{ display: 'block', fontSize: 'var(--text-label)' }}>{item.topic}</strong>
                    <span style={{ fontSize: 'var(--text-meta)', color: 'var(--color-ink-muted)' }}>
                      {item.date}
                    </span>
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
