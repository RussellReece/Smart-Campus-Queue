export const QUEUE_STATUS = {
  waiting: { label: 'Menunggu', variant: 's-waiting', icon: 'waiting' },
  called: { label: 'Dipanggil', variant: 's-called', icon: 'called' },
  serving: { label: 'Dilayani', variant: 's-serving', icon: 'serving' },
  completed: { label: 'Selesai', variant: 's-completed', icon: 'completed' },
  skipped: { label: 'Dilewati', variant: 's-skipped', icon: 'skipped' },
  cancelled: { label: 'Dibatalkan', variant: 's-cancelled', icon: 'cancelled' },
}

export const APPOINTMENT_STATUS = {
  confirmed: { label: 'Dikonfirmasi', variant: 's-completed', icon: 'completed' },
  completed: { label: 'Selesai', variant: 's-completed', icon: 'completed' },
  cancelled_by_student: { label: 'Dibatalkan Mahasiswa', variant: 's-cancelled', icon: 'cancelled' },
  cancelled_by_lecturer: { label: 'Dibatalkan Dosen', variant: 's-cancelled', icon: 'cancelled' },
}

export const LETTER_STATUS = {
  submitted: { label: 'Diajukan', variant: 's-waiting', icon: 'waiting' },
  processing: { label: 'Diproses', variant: 's-serving', icon: 'serving' },
  revision: { label: 'Perlu Revisi', variant: 's-skipped', icon: 'skipped' },
  ready_for_pickup: { label: 'Siap Diambil', variant: 's-called', icon: 'called' },
  completed: { label: 'Selesai', variant: 's-completed', icon: 'completed' },
  rejected: { label: 'Ditolak', variant: 's-cancelled', icon: 'cancelled' },
  cancelled_by_student: { label: 'Dibatalkan', variant: 's-cancelled', icon: 'cancelled' },
}

export const GENERAL_STATUS = {
  available: { label: 'Tersedia', variant: 's-completed', icon: 'completed' },
  booked: { label: 'Dibooking', variant: 's-serving', icon: 'serving' },
  unavailable: { label: 'Tidak Tersedia', variant: 's-waiting', icon: 'waiting' },
  blocked: { label: 'Diblokir', variant: 's-cancelled', icon: 'cancelled' },
  active: { label: 'Aktif', variant: 's-completed', icon: 'completed' },
  inactive: { label: 'Nonaktif', variant: 's-cancelled', icon: 'cancelled' },
}

export const STATUS_MAP = {
  ...QUEUE_STATUS,
  ...APPOINTMENT_STATUS,
  ...LETTER_STATUS,
  ...GENERAL_STATUS,
}

export function getStatusMeta(status) {
  if (!status) return { label: '-', variant: 's-waiting', icon: 'waiting' }
  const key = String(status).toLowerCase()
  return (
    STATUS_MAP[key] || {
      label: status,
      variant: 's-waiting',
      icon: 'waiting',
    }
  )
}
