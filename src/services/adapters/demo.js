import { queueServices } from '../../mocks/queueData.js'
import { buildAdminHistorySeed } from '../../mocks/adminDashboardSeed.js'
import {
  daysSinceIso,
  formatDayMonthNumeric,
  formatDurationMinutes,
  formatShortDayLabel,
  minutesBetweenIso,
  minutesSinceIso,
  shiftDateString,
} from '../../utils/clock.js'
import { nowIso, todayDateString } from '../../utils/clock.js'
import {
  readDemoList,
  readDemoObject,
  writeDemoList,
  writeDemoObject,
} from '../demoStorage.js'

const KEYS = {
  queues: 'smartcampus-queues',
  sequences: 'smartcampus-daily-sequences',
  counters: 'smartcampus-counters',
  availability: 'smartcampus-lecturer-availability',
  appointments: 'smartcampus-appointments',
  letters: 'smartcampus-letters',
  notifications: 'smartcampus-notifications',
  settings: 'smartcampus-settings',
}

const SERVICE_REQUIREMENTS = {
  pmb: 'Siapkan identitas diri atau nomor pendaftaran calon mahasiswa.',
  tu: 'Siapkan KTM atau nomor referensi surat bila mengambil dokumen.',
  advising: 'Siapkan KRS atau catatan konsultasi akademik.',
}

const defaultCounters = [
  { id: 'CTR-1', code: 'L-01', name: 'Loket 1 — Informasi PMB', location: 'Pusat layanan informasi kampus', service_id: 'pmb', is_active: true },
  { id: 'CTR-2', code: 'L-02', name: 'Loket 2 — Tata Usaha', location: 'Gedung administrasi · Lantai 1', service_id: 'tu', is_active: true },
  { id: 'CTR-3', code: 'L-03', name: 'Loket 3 — Layanan Akademik', location: 'Student Success Center · Room 204', service_id: 'advising', is_active: true },
]

const defaultQueues = [
  {
    id: 'q-1',
    queue_date: todayDateString(),
    display_number: 'P-011',
    ticket_code: 'A7K9M2X4',
    service_id: 'pmb',
    service_name: 'Informasi PMB',
    location: 'Pusat layanan informasi kampus',
    guest_name: 'Sofia Chen',
    contact: '081234567890',
    letter_ref: null,
    status: 'serving',
    counter_id: 'CTR-1',
    counter_name: 'Loket 1 — Informasi PMB',
    recall_count: 0,
    requeue_count: 0,
    created_at: '2026-11-23T01:10:00.000Z',
    called_at: '2026-11-23T01:15:00.000Z',
    started_at: '2026-11-23T01:16:00.000Z',
    finished_at: null,
    status_history: [
      { status: 'waiting', at: '2026-11-23T01:10:00.000Z', note: 'Tiket dibuat' },
      { status: 'called', at: '2026-11-23T01:15:00.000Z', note: 'Dipanggil ke Loket 1' },
      { status: 'serving', at: '2026-11-23T01:16:00.000Z', note: 'Mulai dilayani' },
    ],
  },
  {
    id: 'q-2',
    queue_date: todayDateString(),
    display_number: 'P-012',
    ticket_code: 'R4T8N1Q6',
    service_id: 'pmb',
    service_name: 'Informasi PMB',
    location: 'Pusat layanan informasi kampus',
    guest_name: 'Noah Williams',
    contact: '081298765432',
    letter_ref: null,
    status: 'waiting',
    counter_id: null,
    counter_name: null,
    recall_count: 0,
    requeue_count: 0,
    created_at: '2026-11-23T01:18:00.000Z',
    called_at: null,
    started_at: null,
    finished_at: null,
    status_history: [
      { status: 'waiting', at: '2026-11-23T01:18:00.000Z', note: 'Tiket dibuat' },
    ],
  },
  {
    id: 'q-3',
    queue_date: todayDateString(),
    display_number: 'T-004',
    ticket_code: 'Z9W3L5P2',
    service_id: 'tu',
    service_name: 'Tata Usaha',
    location: 'Gedung administrasi · Lantai 1',
    guest_name: 'Mia Patel',
    contact: '081345678901',
    letter_ref: 'SRT-2026-001',
    status: 'waiting',
    counter_id: null,
    counter_name: null,
    recall_count: 0,
    requeue_count: 0,
    created_at: '2026-11-23T01:22:00.000Z',
    called_at: null,
    started_at: null,
    finished_at: null,
    status_history: [
      { status: 'waiting', at: '2026-11-23T01:22:00.000Z', note: 'Tiket dibuat' },
    ],
  },
]

const defaultSettings = {
  institution_name: 'Universitas Smart Campus',
  institution_email: 'layanan@smartcampus.ac.id',
  institution_phone: '(021) 555-0192',
  institution_address: 'Jl. Pendidikan No. 1, Kampus Terpadu',
  open_hour: '08:00',
  close_hour: '16:00',
  pmb_active: true,
  tu_active: true,
  daily_quota: 200,
  default_slot_duration: 30,
  no_show_minutes: 3,
  queue_refresh_seconds: 10,
}

const defaultRules = [
  { id: 'rule-1', lecturer_id: 'LEC-001', weekday: 1, day_name: 'Senin', start_time: '09:00', end_time: '11:00', duration_minutes: 30, valid_from: '2026-11-01', valid_until: '2027-02-28', is_active: true },
  { id: 'rule-2', lecturer_id: 'LEC-001', weekday: 3, day_name: 'Rabu', start_time: '13:00', end_time: '15:00', duration_minutes: 30, valid_from: '2026-11-01', valid_until: '2027-02-28', is_active: true },
  { id: 'rule-3', lecturer_id: 'LEC-001', weekday: 5, day_name: 'Jumat', start_time: '09:30', end_time: '11:00', duration_minutes: 30, valid_from: '2026-11-01', valid_until: '2027-02-28', is_active: true },
]

const defaultAvailability = {
  rules: defaultRules,
  exceptions: ['2026-11-25'],
  blocked_slots: {},
}

const defaultAppointments = [
  {
    id: 'AP-1042',
    slot_id: 'LEC-001|2026-11-27|10:30',
    student_id: 'STU-001',
    student_name: 'Andi Pratama',
    nim: '2023010012',
    lecturer_id: 'LEC-001',
    lecturer_name: 'Dr. Budi Santoso',
    date: '2026-11-27',
    time: '10:30',
    starts_at: '2026-11-27T03:30:00.000Z',
    ends_at: '2026-11-27T04:00:00.000Z',
    topic: 'Perencanaan mata kuliah',
    notes: 'Bimbingan KRS semester genap',
    type: 'Academic advising',
    status: 'confirmed',
    cancel_reason: '',
    status_history: [
      { status: 'confirmed', at: '2026-11-20T09:00:00.000Z', note: 'Booking dibuat (confirmed)' },
    ],
  },
  {
    id: 'AP-1038',
    slot_id: 'daniel|2026-11-14|13:00',
    student_id: 'STU-001',
    student_name: 'Andi Pratama',
    nim: '2023010012',
    lecturer_id: 'daniel',
    lecturer_name: 'Dr. Daniel Reyes',
    date: '2026-11-14',
    time: '13:00',
    starts_at: '2026-11-14T06:00:00.000Z',
    ends_at: '2026-11-14T06:30:00.000Z',
    topic: 'Review portofolio',
    notes: '',
    type: 'Office hours',
    status: 'completed',
    cancel_reason: '',
    status_history: [
      { status: 'completed', at: '2026-11-14T06:45:00.000Z', note: 'Sesi selesai' },
    ],
  },
]

const defaultLetters = [
  {
    id: 'SRT-2026-001',
    student_id: 'STU-001',
    student_name: 'Andi Pratama',
    nim: '2023010012',
    type: 'Surat Keterangan Aktif Kuliah',
    purpose: 'Pengajuan beasiswa semester ganjil',
    status: 'ready_for_pickup',
    note: 'Silakan ambil di loket Tata Usaha lantai 1.',
    resubmission_count: 0,
    created_at: '2026-11-12T09:00:00.000Z',
    status_history: [
      { status: 'submitted', at: '2026-11-12T09:00:00.000Z', note: 'Diajukan oleh mahasiswa' },
      { status: 'ready_for_pickup', at: '2026-11-14T04:00:00.000Z', note: 'Siap diambil di loket TU' },
    ],
  },
  {
    id: 'SRT-2026-002',
    student_id: 'STU-001',
    student_name: 'Andi Pratama',
    nim: '2023010012',
    type: 'Surat Pengantar Magang',
    purpose: 'Magang industri di PT Teknologi Nusantara',
    status: 'revision',
    note: 'Mohon lengkapi nama divisi tujuan dan alamat perusahaan.',
    resubmission_count: 0,
    created_at: '2026-11-15T10:30:00.000Z',
    status_history: [
      { status: 'submitted', at: '2026-11-15T10:30:00.000Z', note: 'Diajukan oleh mahasiswa' },
      { status: 'revision', at: '2026-11-16T03:00:00.000Z', note: 'Perlu melengkapi alamat perusahaan' },
    ],
  },
  {
    id: 'SRT-2026-003',
    student_id: 'STU-002',
    student_name: 'Siti Rahma',
    nim: '2022010045',
    type: 'Transkrip Nilai Sementara',
    purpose: 'Keperluan administrasi pertukaran pelajar',
    status: 'processing',
    note: 'Sedang diverifikasi akademik.',
    resubmission_count: 0,
    created_at: '2026-11-17T14:00:00.000Z',
    status_history: [
      { status: 'submitted', at: '2026-11-17T14:00:00.000Z', note: 'Diajukan oleh mahasiswa' },
      { status: 'processing', at: '2026-11-18T02:00:00.000Z', note: 'Sedang diproses Admin' },
    ],
  },
]

const defaultNotifications = [
  {
    id: 'notif-1',
    title: 'Selamat datang di Smart Campus',
    message: 'Sistem antrean dan layanan akademik siap digunakan.',
    type: 'info',
    delivery_status: 'delivered',
    read_at: null,
    created_at: '2026-11-23T01:00:00.000Z',
  },
]

function generateUniqueTicketCode(existingList) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const existing = new Set(existingList.map((q) => String(q.ticket_code).toUpperCase()))
  for (let attempt = 0; attempt < 20; attempt += 1) {
    let code = ''
    for (let i = 0; i < 8; i += 1) {
      code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    if (!existing.has(code)) return code
  }
  return `T${Date.now().toString(36).slice(-7).toUpperCase()}`
}

function prefixForService(serviceId) {
  if (serviceId === 'pmb') return 'P'
  if (serviceId === 'tu') return 'T'
  return 'Q'
}

function ensureList(key, fallback) {
  const existing = readDemoList(key)
  if (existing.length > 0) return existing
  writeDemoList(key, fallback)
  return fallback
}

function nextDailySequence(serviceId, queueDate, existingList) {
  const seqMap = readDemoObject(KEYS.sequences, {})
  const key = `${serviceId}:${queueDate}`
  const fallbackBase = existingList.filter(
    (q) => q.service_id === serviceId && (q.queue_date || todayDateString()) === queueDate
  ).length + 12
  const nextNum = (seqMap[key] || fallbackBase) + 1
  writeDemoObject(KEYS.sequences, { ...seqMap, [key]: nextNum })
  return nextNum
}

function appendNotification({ title, message, type = 'info', delivery_status = 'delivered' }) {
  const list = ensureList(KEYS.notifications, defaultNotifications)
  const item = {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    message,
    type,
    delivery_status,
    read_at: null,
    created_at: nowIso(),
  }
  const next = [item, ...list].slice(0, 30)
  writeDemoList(KEYS.notifications, next)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('smartcampus-notifications-updated'))
  }
  return item
}

function toMinutes(timeStr) {
  const [h, m] = String(timeStr || '00:00').split(':').map(Number)
  return h * 60 + m
}

function materializeSlots(availability, appointments, lecturerId = 'LEC-001', range = {}) {
  const baseDate = todayDateString()
  const base = new Date(`${baseDate}T00:00:00`)
  const rules = (availability.rules || []).filter((r) => r.is_active !== false)
  const exceptions = availability.exceptions || []
  const blockedMap = availability.blocked_slots || {}
  const activeAppts = appointments.filter((a) => a.status === 'confirmed')

  const slots = []
  for (let i = 0; i < 28; i += 1) {
    const d = new Date(base)
    d.setDate(base.getDate() + i)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    const isoDate = `${y}-${m}-${day}`
    if (range.from && isoDate < range.from) continue
    if (range.to && isoDate > range.to) continue

    const weekday = d.getDay()
    const isException = exceptions.includes(isoDate)

    const matchingRules = rules.filter(
      (r) =>
        r.weekday === weekday &&
        (!r.valid_from || isoDate >= r.valid_from) &&
        (!r.valid_until || isoDate <= r.valid_until)
    )

    for (const rule of matchingRules) {
      let cur = toMinutes(rule.start_time)
      const endMin = toMinutes(rule.end_time)
      const duration = Number(rule.duration_minutes) || 30

      while (cur + duration <= endMin) {
        const hh = String(Math.floor(cur / 60)).padStart(2, '0')
        const mm = String(cur % 60).padStart(2, '0')
        const time = `${hh}:${mm}`
        const slotId = `${lecturerId}|${isoDate}|${time}`
        const appt = activeAppts.find(
          (a) =>
            a.slot_id === slotId ||
            (a.date === isoDate && a.time === time && (!lecturerId || a.lecturer_id === lecturerId))
        )

        let status = 'available'
        if (appt) status = 'booked'
        else if (isException || blockedMap[slotId]) status = 'blocked'

        slots.push({
          id: slotId,
          lecturer_id: lecturerId,
          rule_id: rule.id,
          date: isoDate,
          day_name: rule.day_name,
          time,
          duration_minutes: duration,
          status,
          appointment_id: appt ? appt.id : null,
          booked_by: appt ? appt.student_name : null,
        })
        cur += duration
      }
    }
  }
  return slots
}

const demoAdapter = {
  // SEQ-1 langkah 2-6; FR-PUB-01
  getActiveServices() {
    const queues = ensureList(KEYS.queues, defaultQueues)
    const counters = ensureList(KEYS.counters, defaultCounters)
    const settings = { ...defaultSettings, ...(readDemoObject(KEYS.settings, {}) || {}) }

    const services = queueServices.map((s) => {
      const hasActiveCounter = counters.some((c) => c.service_id === s.id && c.is_active)
      const settingEnabled =
        s.id === 'pmb' ? settings.pmb_active !== false : s.id === 'tu' ? settings.tu_active !== false : s.open
      const open = Boolean(s.open && settingEnabled && (hasActiveCounter || s.id === 'pmb' || s.id === 'tu'))
      return {
        ...s,
        open,
        hours: `${settings.open_hour} – ${settings.close_hour} WIB`,
        requirements: SERVICE_REQUIREMENTS[s.id] || 'Siapkan identitas diri sebelum menuju loket.',
        waiting: queues.filter((q) => q.service_id === s.id && q.status === 'waiting').length,
      }
    })
    return { ok: true, data: services }
  },

  // SEQ-1 langkah 9-20; FR-PUB-02..06, FR-PUB-15..17
  createTicket({ service_id, guest_name, contact = '', letter_ref = '', idempotency_key = '' }) {
    const servicesRes = this.getActiveServices()
    const service = (servicesRes.data || []).find((s) => s.id === service_id)
    if (!service || !service.open) {
      return { ok: false, status: 409, message: 'Layanan sedang tutup atau tidak tersedia.' }
    }

    const errors = {}
    if (!guest_name || !guest_name.trim()) {
      errors.guest_name = ['Nama lengkap wajib diisi.']
    }
    if (contact && contact.trim().length > 0 && contact.trim().length < 5) {
      errors.contact = ['Nomor HP atau email minimal 5 karakter bila diisi.']
    }
    if (Object.keys(errors).length > 0) {
      return { ok: false, status: 422, message: 'Periksa kembali isian formulir.', errors }
    }

    const list = ensureList(KEYS.queues, defaultQueues)
    if (idempotency_key) {
      const existing = list.find((q) => q.idempotency_key === idempotency_key)
      if (existing) return { ok: true, data: existing }
    }

    const settings = { ...defaultSettings, ...(readDemoObject(KEYS.settings, {}) || {}) }
    const queueDate = todayDateString()
    const todayCount = list.filter((q) => q.service_id === service_id && q.queue_date === queueDate).length
    if (todayCount >= (settings.daily_quota || 200)) {
      return { ok: false, status: 409, message: 'Kuota harian layanan ini sudah penuh.' }
    }

    const seqNum = nextDailySequence(service_id, queueDate, list)
    const prefix = prefixForService(service_id)
    const display_number = `${prefix}-${String(seqNum).padStart(3, '0')}`
    const ticket_code = generateUniqueTicketCode(list)
    const timestamp = nowIso()

    const ticket = {
      id: `q-${Date.now()}`,
      queue_date: queueDate,
      display_number,
      ticket_code,
      service_id: service.id,
      service_name: service.name,
      location: service.location,
      guest_name: guest_name.trim(),
      contact: contact ? contact.trim() : '',
      letter_ref: letter_ref || null,
      idempotency_key: idempotency_key || null,
      status: 'waiting',
      counter_id: null,
      counter_name: null,
      recall_count: 0,
      requeue_count: 0,
      created_at: timestamp,
      called_at: null,
      started_at: null,
      finished_at: null,
      status_history: [
        {
          status: 'waiting',
          at: timestamp,
          note: letter_ref ? `Tiket dibuat (ref surat ${letter_ref})` : 'Tiket dibuat',
        },
      ],
    }

    writeDemoList(KEYS.queues, [...list, ticket])
    return { ok: true, data: ticket }
  },

  // SEQ-2 langkah 4-10; FR-PUB-07..09, 12, 13
  getQueueStatus(ticketCode) {
    const normalized = String(ticketCode || '').trim().toUpperCase()
    // Reject display_number format (e.g. P-012, T-004, Q-025)
    if (/^[A-Z]-\d{2,4}$/.test(normalized)) {
      return {
        ok: false,
        status: 404,
        message: 'Gunakan kode tracking 8 karakter acak, bukan nomor panggil loket.',
      }
    }

    const list = ensureList(KEYS.queues, defaultQueues)
    const found = list.find((q) => String(q.ticket_code).toUpperCase() === normalized)
    if (!found) {
      return { ok: false, status: 404, message: 'Kode tracking tidak ditemukan.' }
    }

    const waiting_ahead =
      found.status === 'waiting'
        ? list.filter(
            (q) =>
              q.service_id === found.service_id &&
              q.status === 'waiting' &&
              q.created_at < found.created_at
          ).length
        : 0

    return {
      ok: true,
      data: {
        id: found.id,
        display_number: found.display_number,
        ticket_code: found.ticket_code,
        service_id: found.service_id,
        service_name: found.service_name,
        location: found.location,
        status: found.status,
        counter_id: found.counter_id,
        counter_name: found.counter_name,
        waiting_ahead,
        called_at: found.called_at,
      },
    }
  },

  getQueues() {
    return { ok: true, data: ensureList(KEYS.queues, defaultQueues) }
  },

  getCounters() {
    return { ok: true, data: ensureList(KEYS.counters, defaultCounters) }
  },

  createCounter({ code, name, location, service_id }) {
    if (!code?.trim() || !name?.trim()) {
      return { ok: false, status: 422, message: 'Kode dan nama loket wajib diisi.' }
    }
    const list = ensureList(KEYS.counters, defaultCounters)
    const counter = {
      id: `CTR-${Date.now()}`,
      code: code.trim().toUpperCase(),
      name: name.trim(),
      location: (location || 'Gedung Layanan').trim(),
      service_id: service_id || 'pmb',
      is_active: true,
    }
    writeDemoList(KEYS.counters, [...list, counter])
    return { ok: true, data: counter }
  },

  toggleCounter(id, is_active) {
    const list = ensureList(KEYS.counters, defaultCounters)
    const next = list.map((c) => (c.id === id ? { ...c, is_active } : c))
    writeDemoList(KEYS.counters, next)
    return { ok: true, data: next.find((c) => c.id === id) }
  },

  // SEQ-6 langkah 7-17; FR-ADM-04, FR-ADM-14
  callNextTicket(counterId) {
    const counters = ensureList(KEYS.counters, defaultCounters)
    const counter = counters.find((c) => c.id === counterId)
    if (!counter || !counter.is_active) {
      return { ok: false, status: 409, message: 'Loket tidak aktif atau tidak ditemukan.' }
    }

    const list = ensureList(KEYS.queues, defaultQueues)
    const activeOnCounter = list.find(
      (q) => q.counter_id === counter.id && (q.status === 'called' || q.status === 'serving')
    )
    if (activeOnCounter) {
      return {
        ok: false,
        status: 409,
        message: `${counter.name} masih memiliki tiket aktif (${activeOnCounter.display_number}). Selesaikan atau lewati terlebih dahulu.`,
      }
    }

    // Strictly oldest waiting ticket matching counter's service_id
    const eligible = list
      .filter((q) => q.status === 'waiting' && q.service_id === counter.service_id)
      .sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))

    if (eligible.length === 0) {
      return {
        ok: false,
        status: 404,
        message: `Tidak ada antrean menunggu untuk layanan ${counter.service_id.toUpperCase()}.`,
      }
    }

    const target = eligible[0]
    const timestamp = nowIso()
    const updated = {
      ...target,
      status: 'called',
      counter_id: counter.id,
      counter_name: counter.name,
      recall_count: 0,
      called_at: timestamp,
      status_history: [
        ...(target.status_history || []),
        { status: 'called', at: timestamp, note: `Dipanggil ke ${counter.name}` },
      ],
    }

    const nextList = list.map((q) => (q.id === target.id ? updated : q))
    writeDemoList(KEYS.queues, nextList)

    appendNotification({
      title: `Nomor ${updated.display_number} dipanggil`,
      message: `Silakan menuju ${counter.name} (${updated.service_name}).`,
      type: 'queue',
    })

    return { ok: true, data: updated }
  },

  // SEQ-6 langkah 25-27; FR-ADM-05
  recallTicket(id) {
    const list = ensureList(KEYS.queues, defaultQueues)
    const target = list.find((q) => q.id === id)
    if (!target || target.status !== 'called') {
      return { ok: false, status: 409, message: 'Transisi tidak sah: hanya tiket Dipanggil yang dapat di-recall.' }
    }
    if ((target.recall_count || 0) >= 2) {
      return { ok: false, status: 422, message: 'Maksimal pemanggilan ulang (2 kali) telah tercapai.' }
    }

    const timestamp = nowIso()
    const nextCount = (target.recall_count || 0) + 1
    const nextList = list.map((q) =>
      q.id === id
        ? {
            ...q,
            recall_count: nextCount,
            called_at: timestamp,
            status_history: [
              ...(q.status_history || []),
              { status: 'called', at: timestamp, note: `Panggilan ulang ke-${nextCount}` },
            ],
          }
        : q
    )
    writeDemoList(KEYS.queues, nextList)
    appendNotification({
      title: `Panggilan ulang ${target.display_number}`,
      message: `Menuju ${target.counter_name || 'Loket'} (recall ${nextCount}/2).`,
      type: 'queue',
    })
    return { ok: true, data: nextList.find((q) => q.id === id) }
  },

  // SEQ-6 langkah 19-21; FR-ADM-05
  startServingTicket(id) {
    const list = ensureList(KEYS.queues, defaultQueues)
    const target = list.find((q) => q.id === id)
    if (!target || target.status !== 'called') {
      return { ok: false, status: 409, message: 'Transisi tidak sah: hanya tiket Dipanggil yang dapat mulai dilayani.' }
    }
    const timestamp = nowIso()
    const nextList = list.map((q) =>
      q.id === id
        ? {
            ...q,
            status: 'serving',
            started_at: timestamp,
            status_history: [
              ...(q.status_history || []),
              { status: 'serving', at: timestamp, note: 'Mulai dilayani' },
            ],
          }
        : q
    )
    writeDemoList(KEYS.queues, nextList)
    return { ok: true, data: nextList.find((q) => q.id === id) }
  },

  // SEQ-6 langkah 22-24; FR-ADM-05
  completeTicket(id) {
    const list = ensureList(KEYS.queues, defaultQueues)
    const target = list.find((q) => q.id === id)
    if (!target || target.status !== 'serving') {
      return { ok: false, status: 409, message: 'Transisi tidak sah: hanya tiket Dilayani yang dapat diselesaikan.' }
    }
    const timestamp = nowIso()
    const nextList = list.map((q) =>
      q.id === id
        ? {
            ...q,
            status: 'completed',
            finished_at: timestamp,
            status_history: [
              ...(q.status_history || []),
              { status: 'completed', at: timestamp, note: 'Pelayanan selesai' },
            ],
          }
        : q
    )
    writeDemoList(KEYS.queues, nextList)
    return { ok: true, data: nextList.find((q) => q.id === id) }
  },

  // SEQ-6 langkah 28-30; FR-ADM-05
  skipTicket(id) {
    const list = ensureList(KEYS.queues, defaultQueues)
    const target = list.find((q) => q.id === id)
    if (!target || target.status !== 'called') {
      return { ok: false, status: 409, message: 'Transisi tidak sah: hanya tiket Dipanggil yang dapat dilewati.' }
    }
    const timestamp = nowIso()
    const nextList = list.map((q) =>
      q.id === id
        ? {
            ...q,
            status: 'skipped',
            finished_at: timestamp,
            status_history: [
              ...(q.status_history || []),
              { status: 'skipped', at: timestamp, note: 'Dilewati (no-show)' },
            ],
          }
        : q
    )
    writeDemoList(KEYS.queues, nextList)
    return { ok: true, data: nextList.find((q) => q.id === id) }
  },

  // SEQ-6 langkah 31-33; FR-ADM-05, FR-ADM-15
  requeueTicket(id) {
    const list = ensureList(KEYS.queues, defaultQueues)
    const target = list.find((q) => q.id === id)
    if (!target || target.status !== 'skipped') {
      return { ok: false, status: 409, message: 'Transisi tidak sah: hanya tiket Dilewati yang dapat di-requeue.' }
    }
    if ((target.requeue_count || 0) >= 1) {
      return { ok: false, status: 422, message: 'Tiket hanya dapat dimasukkan kembali ke antrean maksimal 1 kali.' }
    }

    const timestamp = nowIso()
    const updated = {
      ...target,
      status: 'waiting',
      counter_id: null,
      counter_name: null,
      requeue_count: (target.requeue_count || 0) + 1,
      created_at: timestamp,
      finished_at: null,
      status_history: [
        ...(target.status_history || []),
        { status: 'waiting', at: timestamp, note: 'Dimasukkan kembali ke akhir antrean (requeue 1/1)' },
      ],
    }

    const nextList = [...list.filter((q) => q.id !== id), updated]
    writeDemoList(KEYS.queues, nextList)
    return { ok: true, data: updated }
  },

  // SEQ-4 langkah 1-9; FR-LEC-04..07
  getAvailability(lecturerId = 'LEC-001') {
    const state = readDemoObject(KEYS.availability, defaultAvailability)
    const appointments = ensureList(KEYS.appointments, defaultAppointments)
    const slots = materializeSlots(state, appointments, lecturerId)
    return { ok: true, data: { ...state, slots } }
  },

  // SEQ-3 langkah 1-6; FR-STU-03
  getAvailableSlots(lecturerId = 'LEC-001', range = {}) {
    const state = readDemoObject(KEYS.availability, defaultAvailability)
    const appointments = ensureList(KEYS.appointments, defaultAppointments)
    const slots = materializeSlots(state, appointments, lecturerId, range).filter(
      (s) => s.status === 'available'
    )
    return { ok: true, data: slots }
  },

  // SEQ-4 langkah 10-18; FR-LEC-05
  createRule({ weekday, day_name, start_time, end_time, duration_minutes = 30, valid_from = '', valid_until = '' }) {
    const startMin = toMinutes(start_time)
    const endMin = toMinutes(end_time)
    if (startMin >= endMin) {
      return { ok: false, status: 422, message: 'Jam mulai harus lebih awal dari jam selesai.' }
    }
    if (valid_from && valid_until && valid_from > valid_until) {
      return { ok: false, status: 422, message: 'Tanggal mulai berlaku tidak boleh melebihi tanggal berakhir.' }
    }

    const state = readDemoObject(KEYS.availability, defaultAvailability)
    const rules = state.rules || []
    const hasOverlap = rules.some(
      (r) =>
        r.weekday === Number(weekday) &&
        r.is_active !== false &&
        startMin < toMinutes(r.end_time) &&
        endMin > toMinutes(r.start_time)
    )
    if (hasOverlap) {
      return {
        ok: false,
        status: 422,
        message: `Aturan bentrok (overlap) dengan jadwal yang sudah ada pada hari ${day_name}.`,
      }
    }

    const newRule = {
      id: `rule-${Date.now()}`,
      lecturer_id: 'LEC-001',
      weekday: Number(weekday),
      day_name,
      start_time,
      end_time,
      duration_minutes: Number(duration_minutes),
      valid_from: valid_from || null,
      valid_until: valid_until || null,
      is_active: true,
    }
    const next = { ...state, rules: [...rules, newRule] }
    writeDemoObject(KEYS.availability, next)
    return { ok: true, data: newRule }
  },

  // SEQ-4 langkah 19-23; FR-LEC-06
  createException(payload) {
    const dateStr = typeof payload === 'string' ? payload : payload?.date
    if (!dateStr) return { ok: false, status: 422, message: 'Tanggal pengecualian wajib diisi.' }
    const state = readDemoObject(KEYS.availability, defaultAvailability)
    const exceptions = state.exceptions || []
    if (exceptions.includes(dateStr)) {
      return { ok: false, status: 409, message: `Tanggal ${dateStr} sudah ditandai libur.` }
    }
    const next = { ...state, exceptions: [...exceptions, dateStr] }
    writeDemoObject(KEYS.availability, next)
    return { ok: true, data: { date: dateStr } }
  },

  removeException(dateStr) {
    const state = readDemoObject(KEYS.availability, defaultAvailability)
    const next = {
      ...state,
      exceptions: (state.exceptions || []).filter((d) => d !== dateStr),
    }
    writeDemoObject(KEYS.availability, next)
    return { ok: true, data: dateStr }
  },

  // SEQ-4 langkah 24-34; FR-LEC-07, FR-LEC-11..13
  cancelBookedSlot(slotId, reason) {
    if (!reason || !reason.trim()) {
      return { ok: false, status: 422, message: 'Alasan pembatalan wajib diisi.' }
    }
    const state = readDemoObject(KEYS.availability, defaultAvailability)
    const appointments = ensureList(KEYS.appointments, defaultAppointments)
    const targetAppt = appointments.find(
      (a) => a.slot_id === slotId && a.status === 'confirmed'
    )
    const timestamp = nowIso()

    if (targetAppt) {
      const nextAppts = appointments.map((a) =>
        a.id === targetAppt.id
          ? {
              ...a,
              status: 'cancelled_by_lecturer',
              cancel_reason: reason.trim(),
              status_history: [
                ...(a.status_history || []),
                { status: 'cancelled_by_lecturer', at: timestamp, note: reason.trim() },
              ],
            }
          : a
      )
      writeDemoList(KEYS.appointments, nextAppts)
      appendNotification({
        title: 'Slot bimbingan dibatalkan dosen',
        message: `Jadwal ${targetAppt.date} ${targetAppt.time} dibatalkan. Alasan: ${reason.trim()}`,
        type: 'warning',
      })
    }

    const nextState = {
      ...state,
      blocked_slots: { ...(state.blocked_slots || {}), [slotId]: true },
    }
    writeDemoObject(KEYS.availability, nextState)
    return { ok: true, data: { slot_id: slotId, status: 'blocked' } }
  },

  // SEQ-3 langkah 7-19; FR-STU-03..08
  getAppointments() {
    return { ok: true, data: ensureList(KEYS.appointments, defaultAppointments) }
  },

  createAppointment({
    slot_id,
    student_id = 'STU-001',
    student_name = 'Andi Pratama',
    nim = '2023010012',
    lecturer_id,
    lecturer_name,
    date,
    time,
    topic,
    notes = '',
    type = 'Academic advising',
  }) {
    if (!topic || !topic.trim()) {
      return { ok: false, status: 422, message: 'Topik konsultasi wajib diisi.' }
    }

    const list = ensureList(KEYS.appointments, defaultAppointments)
    const activeForStudent = list.filter(
      (a) => a.student_id === student_id && a.status === 'confirmed'
    )

    if (activeForStudent.length >= 2) {
      return {
        ok: false,
        status: 422,
        message: 'Batas maksimal tercapai: Anda hanya dapat memiliki maksimal 2 appointment aktif.',
      }
    }

    const cleanTime = String(time || '').replace(/\s*(AM|PM)/i, '').trim()
    const slotDt = new Date(`${date}T${cleanTime}:00`)
    const twoHoursFromNow = Date.now() + 2 * 60 * 60 * 1000
    if (Number.isNaN(slotDt.getTime()) || slotDt.getTime() < twoHoursFromNow) {
      return {
        ok: false,
        status: 422,
        message: 'Lead time minimal 2 jam: Pilih jadwal minimal 2 jam dari waktu sekarang.',
      }
    }

    const studentConflict = activeForStudent.some((a) => a.date === date && a.time === cleanTime)
    if (studentConflict) {
      return {
        ok: false,
        status: 409,
        message: `Bentrok jadwal: Anda sudah memiliki appointment aktif pada ${date} pukul ${cleanTime}.`,
      }
    }

    // Re-check slot lock at commit time
    const slotTaken = list.some(
      (a) => a.status === 'confirmed' && slot_id && a.slot_id === slot_id
    )
    if (slotTaken) {
      return {
        ok: false,
        status: 409,
        message: 'Slot ini sudah dibooking oleh mahasiswa lain. Silakan pilih slot lain.',
      }
    }

    const timestamp = nowIso()
    const created = {
      id: `AP-${Math.floor(1100 + Math.random() * 8900)}`,
      slot_id: slot_id || `${lecturer_id}|${date}|${cleanTime}`,
      student_id,
      student_name,
      nim,
      lecturer_id,
      lecturer_name,
      date,
      time: cleanTime,
      starts_at: slotDt.toISOString(),
      topic: topic.trim(),
      notes: notes.trim(),
      type,
      status: 'confirmed',
      cancel_reason: '',
      status_history: [
        { status: 'confirmed', at: timestamp, note: 'Booking dibuat (confirmed)' },
      ],
    }

    writeDemoList(KEYS.appointments, [created, ...list])

    appendNotification({
      title: `Booking baru dikonfirmasi (${created.id})`,
      message: `${student_name} menjadwalkan konsultasi dengan ${lecturer_name} pada ${date} pukul ${cleanTime}.`,
      type: 'info',
    })

    return { ok: true, data: created }
  },

  // SEQ-3 langkah 20-28; FR-STU-12
  cancelByStudent(id, studentId = 'STU-001') {
    const list = ensureList(KEYS.appointments, defaultAppointments)
    const target = list.find((a) => a.id === id)
    if (!target) return { ok: false, status: 404, message: 'Appointment tidak ditemukan.' }
    if (target.student_id !== studentId) {
      return { ok: false, status: 403, message: 'Anda tidak berhak membatalkan appointment ini.' }
    }
    if (target.status !== 'confirmed') {
      return { ok: false, status: 409, message: 'Hanya appointment berstatus confirmed yang dapat dibatalkan.' }
    }

    const startDt = new Date(`${target.date}T${target.time}:00`)
    const twoHoursFromNow = Date.now() + 2 * 60 * 60 * 1000
    if (!Number.isNaN(startDt.getTime()) && startDt.getTime() < twoHoursFromNow) {
      return {
        ok: false,
        status: 409,
        message: 'Pembatalan ditolak: Pembatalan oleh mahasiswa minimal 2 jam sebelum sesi dimulai.',
      }
    }

    const timestamp = nowIso()
    const next = list.map((a) =>
      a.id === id
        ? {
            ...a,
            status: 'cancelled_by_student',
            status_history: [
              ...(a.status_history || []),
              { status: 'cancelled_by_student', at: timestamp, note: 'Dibatalkan oleh mahasiswa; slot dilepas' },
            ],
          }
        : a
    )
    writeDemoList(KEYS.appointments, next)
    appendNotification({
      title: `Appointment ${target.id} dibatalkan mahasiswa`,
      message: `${target.student_name} membatalkan sesi ${target.date} pukul ${target.time}. Slot kembali tersedia.`,
      type: 'info',
    })
    return { ok: true, data: next.find((a) => a.id === id) }
  },

  cancelByLecturer(id, reason) {
    if (!reason || !reason.trim()) {
      return { ok: false, status: 422, message: 'Alasan pembatalan wajib diisi.' }
    }
    const list = ensureList(KEYS.appointments, defaultAppointments)
    const target = list.find((a) => a.id === id)
    if (!target) return { ok: false, status: 404, message: 'Appointment tidak ditemukan.' }

    const timestamp = nowIso()
    const next = list.map((a) =>
      a.id === id
        ? {
            ...a,
            status: 'cancelled_by_lecturer',
            cancel_reason: reason.trim(),
            status_history: [
              ...(a.status_history || []),
              { status: 'cancelled_by_lecturer', at: timestamp, note: reason.trim() },
            ],
          }
        : a
    )
    writeDemoList(KEYS.appointments, next)
    appendNotification({
      title: 'Appointment dibatalkan dosen',
      message: `${target.lecturer_name} membatalkan jadwal ${target.date} ${target.time}. Alasan: ${reason.trim()}`,
      type: 'warning',
    })
    return { ok: true, data: next.find((a) => a.id === id) }
  },

  completeAppointment(id) {
    const list = ensureList(KEYS.appointments, defaultAppointments)
    const timestamp = nowIso()
    const next = list.map((a) =>
      a.id === id
        ? {
            ...a,
            status: 'completed',
            status_history: [
              ...(a.status_history || []),
              { status: 'completed', at: timestamp, note: 'Sesi bimbingan selesai' },
            ],
          }
        : a
    )
    writeDemoList(KEYS.appointments, next)
    return { ok: true, data: next.find((a) => a.id === id) }
  },

  // SEQ-3 note: Reschedule = cancel + booking baru (tanpa status baru)
  rescheduleAppointment(id, { date, time, actor = 'lecturer' }) {
    const list = ensureList(KEYS.appointments, defaultAppointments)
    const old = list.find((a) => a.id === id)
    if (!old) return { ok: false, status: 404, message: 'Appointment tidak ditemukan.' }

    const timestamp = nowIso()
    const cancelStatus = actor === 'student' ? 'cancelled_by_student' : 'cancelled_by_lecturer'
    const updatedOldList = list.map((a) =>
      a.id === id
        ? {
            ...a,
            status: cancelStatus,
            cancel_reason: `Dijadwalkan ulang ke ${date} ${time}`,
            status_history: [
              ...(a.status_history || []),
              { status: cancelStatus, at: timestamp, note: `Reschedule (cancel) ke ${date} ${time}` },
            ],
          }
        : a
    )

    const newAppt = {
      ...old,
      id: `AP-${Math.floor(1100 + Math.random() * 8900)}`,
      slot_id: `${old.lecturer_id}|${date}|${time}`,
      date,
      time,
      status: 'confirmed',
      cancel_reason: '',
      status_history: [
        ...(old.status_history || []),
        { status: 'confirmed', at: timestamp, note: `Booking baru hasil reschedule dari ${old.id}` },
      ],
    }

    writeDemoList(KEYS.appointments, [newAppt, ...updatedOldList])
    return { ok: true, data: newAppt }
  },

  // SEQ-5 langkah 2-18; FR-STU-09..11, 14..16, FR-ADM-08..09
  getLetters() {
    return { ok: true, data: ensureList(KEYS.letters, defaultLetters) }
  },

  submitLetter({ type, purpose, student_id = 'STU-001', student_name = 'Andi Pratama', nim = '2023010012' }) {
    if (!type || !purpose?.trim()) {
      return { ok: false, status: 422, message: 'Jenis surat dan keperluan wajib diisi.' }
    }
    const list = ensureList(KEYS.letters, defaultLetters)
    const timestamp = nowIso()
    const item = {
      id: `SRT-2026-${String(list.length + 1).padStart(3, '0')}`,
      student_id,
      student_name,
      nim,
      type,
      purpose: purpose.trim(),
      status: 'submitted',
      note: '',
      resubmission_count: 0,
      created_at: timestamp,
      status_history: [{ status: 'submitted', at: timestamp, note: 'Diajukan oleh mahasiswa' }],
    }
    writeDemoList(KEYS.letters, [item, ...list])
    return { ok: true, data: item }
  },

  resubmitLetter(id, { purpose }) {
    if (!purpose?.trim()) {
      return { ok: false, status: 422, message: 'Keterangan revisi wajib diisi.' }
    }
    const list = ensureList(KEYS.letters, defaultLetters)
    const target = list.find((l) => l.id === id)
    if (!target || target.status !== 'revision') {
      return { ok: false, status: 409, message: 'Hanya surat berstatus Perlu Revisi yang dapat dikirim ulang.' }
    }
    const timestamp = nowIso()
    const nextCount = (target.resubmission_count || 0) + 1
    const next = list.map((l) =>
      l.id === id
        ? {
            ...l,
            purpose: purpose.trim(),
            status: 'submitted',
            resubmission_count: nextCount,
            note: 'Dikirim ulang oleh mahasiswa setelah revisi.',
            status_history: [
              ...(l.status_history || []),
              { status: 'submitted', at: timestamp, note: `Kirim ulang revisi ke-${nextCount}` },
            ],
          }
        : l
    )
    writeDemoList(KEYS.letters, next)
    return { ok: true, data: next.find((l) => l.id === id) }
  },

  cancelLetterByStudent(id) {
    const list = ensureList(KEYS.letters, defaultLetters)
    const target = list.find((l) => l.id === id)
    if (!target || ['completed', 'rejected', 'cancelled_by_student'].includes(target.status)) {
      return { ok: false, status: 409, message: 'Surat yang sudah selesai tidak dapat dibatalkan.' }
    }
    const timestamp = nowIso()
    const next = list.map((l) =>
      l.id === id
        ? {
            ...l,
            status: 'cancelled_by_student',
            status_history: [
              ...(l.status_history || []),
              { status: 'cancelled_by_student', at: timestamp, note: 'Dibatalkan oleh mahasiswa' },
            ],
          }
        : l
    )
    writeDemoList(KEYS.letters, next)
    return { ok: true, data: next.find((l) => l.id === id) }
  },

  updateLetterStatus(id, { status, note = '' }) {
    if ((status === 'revision' || status === 'rejected') && !note.trim()) {
      return {
        ok: false,
        status: 422,
        message: 'Catatan wajib diisi untuk status Perlu Revisi atau Ditolak.',
      }
    }
    const list = ensureList(KEYS.letters, defaultLetters)
    const target = list.find((l) => l.id === id)
    if (!target) return { ok: false, status: 404, message: 'Pengajuan surat tidak ditemukan.' }

    const timestamp = nowIso()
    const next = list.map((l) =>
      l.id === id
        ? {
            ...l,
            status,
            note: note || l.note,
            status_history: [
              ...(l.status_history || []),
              { status, at: timestamp, note: note || `Status diubah menjadi ${status}` },
            ],
          }
        : l
    )
    writeDemoList(KEYS.letters, next)

    appendNotification({
      title: `Status surat ${target.id} diperbarui`,
      message: `${target.type} kini berstatus ${status}.${note ? ` Catatan: ${note}` : ''}`,
      type: 'info',
    })
    return { ok: true, data: next.find((l) => l.id === id) }
  },

  // Notifications
  getNotifications() {
    return { ok: true, data: ensureList(KEYS.notifications, defaultNotifications) }
  },

  markAllRead() {
    const timestamp = nowIso()
    const next = ensureList(KEYS.notifications, defaultNotifications).map((n) => ({
      ...n,
      read_at: n.read_at || timestamp,
    }))
    writeDemoList(KEYS.notifications, next)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('smartcampus-notifications-updated'))
    }
    return { ok: true, data: next }
  },

  // Settings
  getSettings() {
    const stored = readDemoObject(KEYS.settings, null)
    return { ok: true, data: stored ? { ...defaultSettings, ...stored } : defaultSettings }
  },

  saveSettings(payload) {
    const merged = { ...defaultSettings, ...payload }
    writeDemoObject(KEYS.settings, merged)
    return { ok: true, data: merged }
  },

  markNotificationRead(id) {
    const timestamp = nowIso()
    const next = ensureList(KEYS.notifications, defaultNotifications).map((n) =>
      n.id === id ? { ...n, read_at: n.read_at || timestamp } : n
    )
    writeDemoList(KEYS.notifications, next)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('smartcampus-notifications-updated'))
    }
    return { ok: true, data: next }
  },

  // SEQ-6 agregat dashboard Admin (read-only); PROPOSED GET /api/admin/dashboard
  getAdminDashboardSummary(options = {}) {
    const todayIso = todayDateString()
    const useSeed = options.useSeed !== false

    const storedQueues = readDemoList(KEYS.queues)
    const storedCounters = readDemoList(KEYS.counters)
    const storedAppointments = readDemoList(KEYS.appointments)
    const storedLetters = readDemoList(KEYS.letters)

    const queues = useSeed ? ensureList(KEYS.queues, defaultQueues) : storedQueues
    const counters = useSeed ? ensureList(KEYS.counters, defaultCounters) : storedCounters
    const appointments = useSeed ? ensureList(KEYS.appointments, defaultAppointments) : storedAppointments
    const letters = useSeed ? ensureList(KEYS.letters, defaultLetters) : storedLetters

    const hasAnyData =
      queues.length > 0 || counters.length > 0 || appointments.length > 0 || letters.length > 0

    if (!hasAnyData) {
      return {
        ok: true,
        data: {
          generated_at: nowIso(),
          today_date: todayIso,
          is_empty: true,
          action_items: [],
          today_summary: {
            waiting_count: 0,
            serving_count: 0,
            completed_today_count: 0,
            avg_wait_minutes: null,
          },
          charts: {
            tickets_last_7_days: [],
            today_status_distribution: [],
            wait_and_service_by_service: [],
            appointments_next_14_days: [],
            letters_by_status: [],
          },
        },
      }
    }

    const todayQueues = queues.filter((q) => (q.queue_date || todayIso) === todayIso)

    // 1. Panel Perlu tindakan (6 kondisi nyata)
    const actionItems = []

    const waitingTickets = todayQueues
      .filter((q) => q.status === 'waiting')
      .sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')))
    if (waitingTickets.length > 0) {
      const oldest = waitingTickets[0]
      const waitMins = minutesSinceIso(oldest.created_at)
      actionItems.push({
        id: 'act-oldest-waiting',
        type: 'oldest_waiting_ticket',
        severity: waitMins !== null && waitMins >= 20 ? 'urgent' : 'warning',
        title: `Tiket menunggu tertua ${oldest.display_number}`,
        detail: `${oldest.service_name || oldest.service_id} · menunggu ${formatDurationMinutes(waitMins)} (${waitingTickets.length} tiket menunggu)`,
        count: waitingTickets.length,
        link: '/admin/queues?status=waiting',
        cta_label: 'Lihat antrean menunggu',
      })
    }

    const activeCounters = counters.filter((c) => c.is_active)
    if (counters.length > 0 && activeCounters.length === 0) {
      actionItems.push({
        id: 'act-counters-offline',
        type: 'counter_attention',
        severity: 'urgent',
        title: 'Semua loket dalam status nonaktif',
        detail: `${counters.length} loket terdaftar belum ada yang dibuka untuk melayani antrean.`,
        count: counters.length,
        link: '/admin/queues?section=counters',
        cta_label: 'Kelola loket',
      })
    } else if (activeCounters.length > 0) {
      const busyCounterIds = new Set(
        todayQueues
          .filter((q) => ['called', 'serving'].includes(q.status) && q.counter_id)
          .map((q) => q.counter_id)
      )
      const idleCounters = activeCounters.filter((c) => !busyCounterIds.has(c.id))
      if (idleCounters.length > 0) {
        const codes = idleCounters.map((c) => c.code || c.name).join(', ')
        actionItems.push({
          id: 'act-counters-idle',
          type: 'counter_attention',
          severity: 'warning',
          title: `${idleCounters.length} loket aktif tanpa tiket`,
          detail: `Loket siap memanggil: ${codes}.`,
          count: idleCounters.length,
          link: '/admin/queues?section=counters',
          cta_label: 'Buka panel loket',
        })
      }
    }

    const submittedLetters = letters.filter((l) => l.status === 'submitted')
    if (submittedLetters.length > 0) {
      actionItems.push({
        id: 'act-letters-submitted',
        type: 'submitted_letters',
        severity: 'warning',
        title: `${submittedLetters.length} pengajuan surat menunggu diproses`,
        detail: `Surat berstatus diajukan belum ditinjau oleh Admin.`,
        count: submittedLetters.length,
        link: '/admin/letters?status=submitted',
        cta_label: 'Proses surat',
      })
    }

    const overduePickupLetters = letters.filter((l) => {
      if (l.status !== 'ready_for_pickup') return false
      const readyEntry = [...(l.status_history || [])]
        .reverse()
        .find((h) => h.status === 'ready_for_pickup')
      const refIso = readyEntry?.at || l.created_at
      const days = daysSinceIso(refIso)
      return days !== null && days > 3
    })
    if (overduePickupLetters.length > 0) {
      actionItems.push({
        id: 'act-letters-overdue-pickup',
        type: 'overdue_pickup_letters',
        severity: 'warning',
        title: `${overduePickupLetters.length} surat siap diambil lebih dari 3 hari`,
        detail: `${overduePickupLetters.map((l) => l.id).slice(0, 3).join(', ')} belum diambil di Tata Usaha.`,
        count: overduePickupLetters.length,
        link: '/admin/letters?status=ready_for_pickup',
        cta_label: 'Tinjau surat siap diambil',
      })
    }

    const cancelledByLecturerToday = appointments.filter((a) => {
      if (a.status !== 'cancelled_by_lecturer') return false
      const cancelEntry = [...(a.status_history || [])]
        .reverse()
        .find((h) => h.status === 'cancelled_by_lecturer')
      const cancelDate = cancelEntry?.at ? String(cancelEntry.at).slice(0, 10) : ''
      return cancelDate === todayIso || a.date === todayIso
    })
    if (cancelledByLecturerToday.length > 0) {
      actionItems.push({
        id: 'act-appointments-cancelled-today',
        type: 'lecturer_cancelled_today',
        severity: 'urgent',
        title: `${cancelledByLecturerToday.length} appointment dibatalkan dosen hari ini`,
        detail: `Periksa apakah mahasiswa terkait memerlukan penjadwalan ulang.`,
        count: cancelledByLecturerToday.length,
        link: '/admin/appointments?status=cancelled_by_lecturer',
        cta_label: 'Lihat appointment dibatalkan',
      })
    }

    const skippedNotRequeued = queues.filter(
      (q) => q.status === 'skipped' && Number(q.requeue_count || 0) === 0
    )
    if (skippedNotRequeued.length > 0) {
      actionItems.push({
        id: 'act-tickets-skipped',
        type: 'skipped_not_requeued',
        severity: 'warning',
        title: `${skippedNotRequeued.length} tiket dilewati belum di-requeue`,
        detail: `Tiket: ${skippedNotRequeued.map((q) => q.display_number).slice(0, 4).join(', ')}.`,
        count: skippedNotRequeued.length,
        link: '/admin/queues?status=skipped',
        cta_label: 'Lihat tiket dilewati',
      })
    }

    // 2. Ringkasan hari ini (4 angka bermakna)
    const waitingCount = todayQueues.filter((q) => q.status === 'waiting').length
    const servingCount = todayQueues.filter((q) => q.status === 'serving').length
    const completedTodayCount = todayQueues.filter((q) => q.status === 'completed').length
    const todayWaitSamples = todayQueues
      .map((q) => minutesBetweenIso(q.created_at, q.called_at))
      .filter((m) => m !== null)
    const avgWaitMinutes =
      todayWaitSamples.length > 0
        ? Math.round(todayWaitSamples.reduce((acc, v) => acc + v, 0) / todayWaitSamples.length)
        : null

    // 3. Grafik (1) Tiket per hari 7 hari terakhir per layanan
    const historySeed =
      useSeed && options.includeHistorySeed !== false && queues.length > 0
        ? buildAdminHistorySeed(todayIso)
        : []
    const allRecentTickets = [...historySeed, ...queues]

    const last7Dates = []
    for (let offset = -6; offset <= 0; offset += 1) {
      last7Dates.push(shiftDateString(todayIso, offset))
    }

    const ticketsLast7Days = last7Dates.map((dateIso) => {
      const dayItems = allRecentTickets.filter((q) => (q.queue_date || todayIso) === dateIso)
      const pmb = dayItems.filter((q) => q.service_id === 'pmb').length
      const tu = dayItems.filter((q) => q.service_id === 'tu').length
      const other = dayItems.filter((q) => q.service_id !== 'pmb' && q.service_id !== 'tu').length
      return {
        date: dateIso,
        label: formatShortDayLabel(dateIso),
        pmb,
        tu,
        other,
        total: pmb + tu + other,
      }
    })

    // 4. Grafik (2) Sebaran status tiket hari ini
    const queueStatusOrder = ['waiting', 'called', 'serving', 'completed', 'skipped', 'cancelled']
    const todayStatusDistribution = queueStatusOrder.map((status) => ({
      status,
      count: todayQueues.filter((q) => q.status === status).length,
    }))

    // 5. Grafik (3) Rata-rata waktu tunggu & durasi layanan per layanan
    const serviceBuckets = [
      { service_id: 'pmb', service_name: 'Informasi PMB' },
      { service_id: 'tu', service_name: 'Tata Usaha' },
    ]
    const waitAndServiceByService = serviceBuckets.map((svc) => {
      const svcTickets = allRecentTickets.filter((q) => q.service_id === svc.service_id)
      const waitSamples = svcTickets
        .map((q) => minutesBetweenIso(q.created_at, q.called_at))
        .filter((m) => m !== null)
      const serviceSamples = svcTickets
        .map((q) => minutesBetweenIso(q.started_at, q.finished_at))
        .filter((m) => m !== null)
      return {
        service_id: svc.service_id,
        service_name: svc.service_name,
        avg_wait_minutes:
          waitSamples.length > 0
            ? Math.round(waitSamples.reduce((a, b) => a + b, 0) / waitSamples.length)
            : 0,
        avg_service_minutes:
          serviceSamples.length > 0
            ? Math.round(serviceSamples.reduce((a, b) => a + b, 0) / serviceSamples.length)
            : 0,
        sample_count: svcTickets.length,
      }
    })

    // 6. Grafik (4) Appointment 14 hari ke depan per hari
    const next14Dates = []
    for (let offset = 0; offset < 14; offset += 1) {
      next14Dates.push(shiftDateString(todayIso, offset))
    }
    const appointmentsNext14Days = next14Dates.map((dateIso) => {
      const dayAppts = appointments.filter((a) => a.date === dateIso)
      const confirmed = dayAppts.filter((a) => a.status === 'confirmed').length
      const completed = dayAppts.filter((a) => a.status === 'completed').length
      const cancelled = dayAppts.filter((a) =>
        ['cancelled_by_student', 'cancelled_by_lecturer'].includes(a.status)
      ).length
      return {
        date: dateIso,
        label: formatDayMonthNumeric(dateIso),
        confirmed,
        completed,
        cancelled,
        total: dayAppts.length,
      }
    })

    // 7. Grafik (5) Surat per status
    const letterStatusOrder = [
      'submitted',
      'processing',
      'revision',
      'ready_for_pickup',
      'completed',
      'rejected',
      'cancelled_by_student',
    ]
    const lettersByStatus = letterStatusOrder.map((status) => ({
      status,
      count: letters.filter((l) => l.status === status).length,
    }))

    return {
      ok: true,
      data: {
        generated_at: nowIso(),
        today_date: todayIso,
        is_empty: false,
        action_items: actionItems,
        today_summary: {
          waiting_count: waitingCount,
          serving_count: servingCount,
          completed_today_count: completedTodayCount,
          avg_wait_minutes: avgWaitMinutes,
        },
        charts: {
          tickets_last_7_days: ticketsLast7Days,
          today_status_distribution: todayStatusDistribution,
          wait_and_service_by_service: waitAndServiceByService,
          appointments_next_14_days: appointmentsNext14Days,
          letters_by_status: lettersByStatus,
        },
      },
    }
  },
}

export default demoAdapter
