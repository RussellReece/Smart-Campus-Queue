import axios from 'axios'

export const API_MODE = import.meta.env.VITE_API_MODE || 'demo'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

export function mapApiError(error) {
  const status = error?.response?.status
  const serverMessage = error?.response?.data?.message

  if (status === 409) {
    return (
      serverMessage ||
      'Konflik jadwal (409): Slot waktu ini sudah dibooking atau bentrok dengan jadwal aktif Anda.'
    )
  }

  if (status === 422) {
    return (
      serverMessage ||
      'Validasi gagal (422): Periksa kembali input, batas maksimal appointment, atau lead time minimal.'
    )
  }

  return serverMessage || error?.message || 'Terjadi kesalahan pada layanan.'
}

export default api
