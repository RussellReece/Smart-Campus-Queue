import { useState } from 'react'
import { Check, Edit3, Plus, UserCheck, UserX } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import ConfirmationDialog from '../../components/ui/ConfirmationDialog.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import Input from '../../components/ui/Input.jsx'
import Modal from '../../components/ui/Modal.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import SearchInput from '../../components/ui/SearchInput.jsx'
import Select from '../../components/ui/Select.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import { demoUsers } from '../../mocks/userData.js'
import { readDemoList, writeDemoList } from '../../services/demoStorage.js'

const STORAGE_KEY = 'sc_admin_users_v1'

const initialUsers = [
  ...demoUsers.map((u) => ({ ...u, status: 'Aktif' })),
  { id: 'STU-002', name: 'Siti Rahma', email: 'siti.rahma@smartcampus.test', role: 'student', status: 'Aktif' },
  { id: 'LEC-002', name: 'Dr. Jordan Lee', email: 'jordan.lee@smartcampus.test', role: 'lecturer', status: 'Aktif' },
  { id: 'LEC-003', name: 'Prof. Amara Okafor', email: 'amara.okafor@smartcampus.test', role: 'lecturer', status: 'Nonaktif' },
]

function loadUsers() {
  const stored = readDemoList(STORAGE_KEY)
  return stored.length ? stored : initialUsers
}

const roleLabels = {
  student: 'Mahasiswa',
  lecturer: 'Dosen',
  admin: 'Admin',
}

export default function UserManagement() {
  const [users, setUsers] = useState(loadUsers)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [notice, setNotice] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', role: 'student' })
  const [toggleTarget, setToggleTarget] = useState(null)

  function saveUsers(next) {
    setUsers(next)
    writeDemoList(STORAGE_KEY, next)
  }

  function openAdd() {
    setEditingUser(null)
    setForm({ name: '', email: '', role: 'student' })
    setModalOpen(true)
  }

  function openEdit(user) {
    setEditingUser(user)
    setForm({ name: user.name, email: user.email, role: user.role })
    setModalOpen(true)
  }

  function handleSave(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim()) return
    if (editingUser) {
      const next = users.map((u) =>
        u.id === editingUser.id ? { ...u, ...form } : u
      )
      saveUsers(next)
      setNotice(`Data pengguna ${form.name} diperbarui.`)
    } else {
      const prefix = form.role === 'admin' ? 'ADM' : form.role === 'lecturer' ? 'LEC' : 'STU'
      const newUser = {
        id: `${prefix}-${String(users.length + 1).padStart(3, '0')}`,
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        status: 'Aktif',
      }
      saveUsers([newUser, ...users])
      setNotice(`Pengguna ${newUser.name} berhasil ditambahkan.`)
    }
    setModalOpen(false)
  }

  function confirmToggleStatus() {
    if (!toggleTarget) return
    const nextStatus = toggleTarget.status === 'Aktif' ? 'Nonaktif' : 'Aktif'
    const next = users.map((u) =>
      u.id === toggleTarget.id ? { ...u, status: nextStatus } : u
    )
    saveUsers(next)
    setNotice(`Status ${toggleTarget.name} diubah menjadi ${nextStatus}.`)
    setToggleTarget(null)
  }

  const filtered = users.filter((u) => {
    const matchesRole = roleFilter === 'all' || u.role === roleFilter
    const q = search.trim().toLowerCase()
    const matchesSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.id.toLowerCase().includes(q)
    return matchesRole && matchesSearch
  })

  const columns = [
    {
      key: 'name',
      label: 'Pengguna',
      render: (row) => (
        <div>
          <strong>{row.name}</strong>
          <span className="table-subtext">{row.id} • {row.email}</span>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Peran',
      render: (row) => roleLabels[row.role] || row.role,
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
          <button
            type="button"
            className="table-action"
            onClick={() => openEdit(row)}
          >
            <Edit3 size={13} /> Edit
          </button>
          <button
            type="button"
            className={`table-action ${row.status === 'Aktif' ? 'table-action-red' : 'table-action-green'}`}
            onClick={() => setToggleTarget(row)}
          >
            {row.status === 'Aktif' ? <UserX size={13} /> : <UserCheck size={13} />}
            {row.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
          </button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        eyebrow="MANAJEMEN PENGGUNA"
        title="Daftar Pengguna Sistem"
        description="Kelola akun mahasiswa, dosen, dan administrator dalam mode demo."
        action={
          <Button variant="primary" onClick={openAdd}>
            <Plus size={16} /> Tambah Pengguna
          </Button>
        }
      />

      {notice && (
        <div className="inline-success" role="status">
          <Check size={16} /> {notice}
        </div>
      )}

      <Card className="management-card">
        <div className="management-toolbar">
          <div>
            <span className="eyebrow">DIREKTORI AKUN</span>
            <h2>Total {filtered.length} Pengguna</h2>
          </div>
          <div className="toolbar-controls">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Cari nama, email, ID..."
              ariaLabel="Cari pengguna"
            />
            <div className="select-control">
              <select
                aria-label="Filter peran"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="all">Semua Peran</option>
                <option value="student">Mahasiswa</option>
                <option value="lecturer">Dosen</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={filtered}
          emptyTitle="Pengguna tidak ditemukan"
          emptyDescription="Coba ubah filter peran atau kata kunci pencarian."
          footer={
            <>
              <span>Menampilkan {filtered.length} dari {users.length} pengguna</span>
              <span>Mode Demo</span>
            </>
          }
        />
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUser ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}
      >
        <form onSubmit={handleSave} style={{ display: 'grid', gap: 14 }}>
          <Input
            id="user-name"
            label="Nama Lengkap"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Contoh: Andi Pratama"
            required
          />
          <Input
            id="user-email"
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="nama@smartcampus.test"
            required
          />
          <Select
            id="user-role"
            label="Peran"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            options={[
              { value: 'student', label: 'Mahasiswa' },
              { value: 'lecturer', label: 'Dosen' },
              { value: 'admin', label: 'Administrator' },
            ]}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              Simpan
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        open={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={confirmToggleStatus}
        title={
          toggleTarget?.status === 'Aktif'
            ? 'Nonaktifkan Pengguna?'
            : 'Aktifkan Pengguna?'
        }
        description={
          toggleTarget
            ? `Apakah Anda yakin ingin mengubah status akun ${toggleTarget.name} menjadi ${
                toggleTarget.status === 'Aktif' ? 'Nonaktif' : 'Aktif'
              }?`
            : ''
        }
        confirmLabel={toggleTarget?.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
        variant={toggleTarget?.status === 'Aktif' ? 'danger' : 'secondary'}
      />
    </>
  )
}
