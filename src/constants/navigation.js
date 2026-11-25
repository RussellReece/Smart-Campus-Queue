export const PUBLIC_NAV_LINKS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/queue', label: 'Ambil Antrean' },
  { to: '/track', label: 'Lacak Antrean' },
]

export const ROLE_NAVIGATION = {
  student: {
    title: 'Student Portal',
    roleLabel: 'Mahasiswa',
    sheetTrigger: 'topbar-burger', // Sheet berisi aksi akun saja
    menus: [
      { label: 'Dashboard', shortLabel: 'Dashboard', path: '/student/dashboard', icon: 'dashboard', inBottomNav: true },
      { label: 'Booking bimbingan', shortLabel: 'Booking', path: '/student/booking', icon: 'calendar', inBottomNav: true },
      { label: 'Riwayat bimbingan', shortLabel: 'Riwayat', path: '/student/appointments', icon: 'clipboard', inBottomNav: true },
      { label: 'Surat keterangan', shortLabel: 'Surat', path: '/student/letters', icon: 'file', inBottomNav: true },
    ],
  },
  lecturer: {
    title: 'Lecturer Portal',
    roleLabel: 'Dosen',
    sheetTrigger: 'topbar-burger', // Sheet berisi aksi akun saja
    menus: [
      { label: 'Dashboard', shortLabel: 'Dashboard', path: '/lecturer/dashboard', icon: 'dashboard', inBottomNav: true },
      { label: 'Ketersediaan jadwal', shortLabel: 'Jadwal', path: '/lecturer/availability', icon: 'calendar', inBottomNav: true },
      { label: 'Jadwal bimbingan', shortLabel: 'Bimbingan', path: '/lecturer/appointments', icon: 'clipboard', inBottomNav: true },
      { label: 'Mahasiswa bimbingan', shortLabel: 'Mahasiswa', path: '/lecturer/students', icon: 'users', inBottomNav: true },
    ],
  },
  admin: {
    title: 'Administration Portal',
    roleLabel: 'Administrator',
    sheetTrigger: 'bottom-more', // Tanpa burger di topbar; "Lainnya" di bottom-nav membuka Sheet berisi semua 7 menu
    menus: [
      { label: 'Dashboard', shortLabel: 'Dashboard', path: '/admin/dashboard', icon: 'dashboard', inBottomNav: true },
      { label: 'Manajemen antrean', shortLabel: 'Antrean', path: '/admin/queues', icon: 'clock', inBottomNav: true },
      { label: 'Manajemen jadwal', shortLabel: 'Jadwal', path: '/admin/schedules', icon: 'calendar', inBottomNav: false },
      { label: 'Booking bimbingan', shortLabel: 'Bimbingan', path: '/admin/appointments', icon: 'clipboard', inBottomNav: false },
      { label: 'Permohonan surat', shortLabel: 'Surat', path: '/admin/letters', icon: 'file', inBottomNav: true },
      { label: 'Manajemen pengguna', shortLabel: 'Pengguna', path: '/admin/users', icon: 'users', inBottomNav: false },
      { label: 'Pengaturan', shortLabel: 'Pengaturan', path: '/admin/settings', icon: 'settings', inBottomNav: false },
    ],
  },
}
