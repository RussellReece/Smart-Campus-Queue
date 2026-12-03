// Seed demo riwayat antrean 6 hari terakhir (D-6 sampai D-1) untuk agregat dashboard Admin.
// Hari ini (D-0) dihitung langsung dari data antrean aktif di demoStorage.
export const ADMIN_HISTORY_SEED_TEMPLATE = [
  { day_offset: -6, pmb_count: 8, tu_count: 6, pmb_wait: 9, pmb_service: 7, tu_wait: 7, tu_service: 6 },
  { day_offset: -5, pmb_count: 11, tu_count: 9, pmb_wait: 11, pmb_service: 8, tu_wait: 8, tu_service: 5 },
  { day_offset: -4, pmb_count: 9, tu_count: 7, pmb_wait: 10, pmb_service: 7, tu_wait: 6, tu_service: 6 },
  { day_offset: -3, pmb_count: 13, tu_count: 10, pmb_wait: 12, pmb_service: 9, tu_wait: 9, tu_service: 7 },
  { day_offset: -2, pmb_count: 10, tu_count: 8, pmb_wait: 8, pmb_service: 7, tu_wait: 7, tu_service: 5 },
  { day_offset: -1, pmb_count: 12, tu_count: 9, pmb_wait: 10, pmb_service: 8, tu_wait: 8, tu_service: 6 },
]

function shiftIsoDate(baseDateIso, offsetDays) {
  const base = new Date(`${baseDateIso}T12:00:00.000Z`)
  base.setUTCDate(base.getUTCDate() + offsetDays)
  return base.toISOString().slice(0, 10)
}

function makeTimestamp(dateIso, minuteOffsetFrom0800) {
  const baseMs = Date.parse(`${dateIso}T01:00:00.000Z`) // 08:00 WIB
  return new Date(baseMs + minuteOffsetFrom0800 * 60000).toISOString()
}

export function buildAdminHistorySeed(todayIso) {
  const tickets = []
  let seq = 1

  for (const row of ADMIN_HISTORY_SEED_TEMPLATE) {
    const queueDate = shiftIsoDate(todayIso, row.day_offset)

    for (let i = 0; i < row.pmb_count; i += 1) {
      const startMin = i * 18
      const waitMin = row.pmb_wait + (i % 3) - 1
      const serviceMin = row.pmb_service + (i % 2)
      const createdAt = makeTimestamp(queueDate, startMin)
      const calledAt = makeTimestamp(queueDate, startMin + waitMin)
      const startedAt = makeTimestamp(queueDate, startMin + waitMin + 1)
      const finishedAt = makeTimestamp(queueDate, startMin + waitMin + 1 + serviceMin)
      tickets.push({
        id: `seed-hist-pmb-${seq}`,
        queue_date: queueDate,
        display_number: `P-${String(i + 1).padStart(3, '0')}`,
        ticket_code: `SP${String(seq).padStart(6, '0')}`,
        service_id: 'pmb',
        service_name: 'Informasi PMB',
        status: i === row.pmb_count - 1 && row.day_offset % 2 === 0 ? 'skipped' : 'completed',
        created_at: createdAt,
        called_at: calledAt,
        started_at: startedAt,
        finished_at: finishedAt,
        requeue_count: 0,
        is_history_seed: true,
      })
      seq += 1
    }

    for (let i = 0; i < row.tu_count; i += 1) {
      const startMin = i * 20 + 5
      const waitMin = row.tu_wait + (i % 3) - 1
      const serviceMin = row.tu_service + (i % 2)
      const createdAt = makeTimestamp(queueDate, startMin)
      const calledAt = makeTimestamp(queueDate, startMin + waitMin)
      const startedAt = makeTimestamp(queueDate, startMin + waitMin + 1)
      const finishedAt = makeTimestamp(queueDate, startMin + waitMin + 1 + serviceMin)
      tickets.push({
        id: `seed-hist-tu-${seq}`,
        queue_date: queueDate,
        display_number: `T-${String(i + 1).padStart(3, '0')}`,
        ticket_code: `ST${String(seq).padStart(6, '0')}`,
        service_id: 'tu',
        service_name: 'Tata Usaha',
        status: 'completed',
        created_at: createdAt,
        called_at: calledAt,
        started_at: startedAt,
        finished_at: finishedAt,
        requeue_count: 0,
        is_history_seed: true,
      })
      seq += 1
    }
  }

  return tickets
}
