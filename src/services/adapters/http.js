import axios from 'axios'

let csrfFetched = false

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  withCredentials: true,
  timeout: 10000,
})

async function ensureCsrf(force = false) {
  if (csrfFetched && !force) return
  const baseOrigin = (import.meta.env.VITE_API_URL || '').replace(/\/api\/?$/, '')
  await axios.get(`${baseOrigin}/sanctum/csrf-cookie`, { withCredentials: true })
  csrfFetched = true
}

export function normalizeHttpError(error) {
  const status = error?.response?.status || 500
  const data = error?.response?.data || {}
  const errors = data.errors || undefined

  if (status === 401) {
    return { status, message: data.message || 'Sesi berakhir. Silakan masuk kembali.' }
  }
  if (status === 403) {
    return { status, message: data.message || 'Anda tidak memiliki akses untuk tindakan ini.' }
  }
  if (status === 404) {
    return { status, message: data.message || 'Data tidak ditemukan.' }
  }
  if (status === 409) {
    return { status, message: data.message || 'Terjadi konflik data. Silakan muat ulang dan coba lagi.' }
  }
  if (status === 422) {
    return { status, message: data.message || 'Validasi gagal. Periksa kembali isian Anda.', errors }
  }
  if (status === 429) {
    return { status, message: 'Terlalu banyak permintaan. Coba lagi beberapa saat.' }
  }
  return {
    status,
    message: data.message || 'Terjadi kesalahan pada server. Silakan coba lagi.',
  }
}

async function request(config, retried419 = false) {
  const method = (config.method || 'get').toLowerCase()
  const isMutation = ['post', 'put', 'patch', 'delete'].includes(method)

  try {
    if (isMutation) {
      await ensureCsrf(retried419)
    }
    const res = await client.request(config)
    return { ok: true, data: res.data }
  } catch (err) {
    const status = err?.response?.status
    if (status === 419 && !retried419) {
      return request(config, true)
    }
    const normalized = normalizeHttpError(err)
    return { ok: false, ...normalized }
  }
}

const httpAdapter = {
  // Queue & Counter (SEQ-1, SEQ-2, SEQ-6)
  getActiveServices: () => request({ method: 'get', url: '/services' }),
  createTicket: (payload) =>
    request({
      method: 'post',
      url: '/queues',
      data: payload,
      headers: payload?.idempotency_key
        ? { 'Idempotency-Key': payload.idempotency_key }
        : undefined,
    }),
  getQueueStatus: (ticketCode) => request({ method: 'get', url: `/queues/${encodeURIComponent(ticketCode)}` }),
  getQueues: (params) => request({ method: 'get', url: '/admin/queues', params }),
  getCounters: (params) => request({ method: 'get', url: '/admin/counters', params }),
  createCounter: (payload) => request({ method: 'post', url: '/admin/counters', data: payload }),
  toggleCounter: (id, isActive) =>
    request({ method: 'patch', url: `/admin/counters/${id}`, data: { is_active: isActive } }),
  callNextTicket: (counterId) =>
    request({ method: 'post', url: '/admin/queues/call-next', data: { counter_id: counterId } }),
  recallTicket: (id) => request({ method: 'post', url: `/admin/queues/${id}/recall` }),
  startServingTicket: (id) => request({ method: 'post', url: `/admin/queues/${id}/start-serving` }),
  completeTicket: (id) => request({ method: 'post', url: `/admin/queues/${id}/complete` }),
  skipTicket: (id) => request({ method: 'post', url: `/admin/queues/${id}/skip` }),
  requeueTicket: (id) => request({ method: 'post', url: `/admin/queues/${id}/requeue` }),

  // Availability (SEQ-3, SEQ-4)
  getAvailableSlots: (lecturerId, params) =>
    request({ method: 'get', url: `/lecturers/${lecturerId}/slots`, params }),
  getAvailability: () => request({ method: 'get', url: '/lecturer/availability-rules' }),
  createRule: (payload) =>
    request({ method: 'post', url: '/lecturer/availability-rules', data: payload }),
  createException: (payload) =>
    request({ method: 'post', url: '/lecturer/availability-exceptions', data: payload }),
  removeException: (exceptionDate) =>
    request({ method: 'delete', url: `/lecturer/availability-exceptions/${exceptionDate}` }),
  cancelBookedSlot: (slotId, reason) =>
    request({
      method: 'post',
      url: `/lecturer/slots/${slotId}/cancel-booking`,
      data: { reason },
    }),

  // Appointment (SEQ-3)
  getAppointments: (params) => request({ method: 'get', url: '/appointments', params }),
  createAppointment: (payload) =>
    request({ method: 'post', url: '/appointments', data: payload }),
  cancelByStudent: (id) => request({ method: 'post', url: `/appointments/${id}/cancel` }),
  cancelByLecturer: (id, reason) =>
    request({ method: 'post', url: `/lecturer/appointments/${id}/cancel`, data: { reason } }),
  completeAppointment: (id) =>
    request({ method: 'post', url: `/lecturer/appointments/${id}/complete` }),
  rescheduleAppointment: (id, payload) =>
    request({ method: 'post', url: `/appointments/${id}/reschedule`, data: payload }),

  // Letters (SEQ-5)
  getLetters: (params) => request({ method: 'get', url: '/letters', params }),
  submitLetter: (payload) => request({ method: 'post', url: '/student/letters', data: payload }),
  resubmitLetter: (id, payload) =>
    request({ method: 'post', url: `/student/letters/${id}/resubmit`, data: payload }),
  cancelLetterByStudent: (id) =>
    request({ method: 'post', url: `/student/letters/${id}/cancel` }),
  updateLetterStatus: (id, payload) =>
    request({ method: 'patch', url: `/admin/letters/${id}/status`, data: payload }),

  // Notifications
  getNotifications: () => request({ method: 'get', url: '/notifications' }),
  markAllRead: () => request({ method: 'post', url: '/notifications/read-all' }),

  // Settings
  getSettings: () => request({ method: 'get', url: '/admin/settings' }),
  saveSettings: (payload) => request({ method: 'put', url: '/admin/settings', data: payload }),

  // Dashboard & Notification extensions (PROPOSED)
  markNotificationRead: (id) => request({ method: 'post', url: `/notifications/${id}/read` }),
  getAdminDashboardSummary: (params) => request({ method: 'get', url: '/admin/dashboard', params }),
}

export default httpAdapter
