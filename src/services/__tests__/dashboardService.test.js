import { afterEach, describe, expect, it } from 'vitest'
import { getAdminDashboardSummary } from '../dashboardService.js'

afterEach(() => {
  localStorage.clear()
})

describe('getAdminDashboardSummary read-only aggregation (P2)', () => {
  it('mengembalikan is_empty true tanpa angka palsu ketika storage kosong dan useSeed false', () => {
    const res = getAdminDashboardSummary({ useSeed: false })
    expect(res.ok).toBe(true)
    expect(res.data.is_empty).toBe(true)
    expect(res.data.action_items).toEqual([])
    expect(res.data.today_summary.waiting_count).toBe(0)
    expect(res.data.today_summary.avg_wait_minutes).toBeNull()
    expect(res.data.charts.tickets_last_7_days).toEqual([])
  })

  it('menghasilkan 7 hari tiket (seed + hari ini), 14 hari appointment, status surat, dan item Perlu tindakan dari data nyata', () => {
    const res = getAdminDashboardSummary()
    expect(res.ok).toBe(true)
    expect(res.data.is_empty).toBe(false)
    expect(res.data.charts.tickets_last_7_days).toHaveLength(7)
    expect(res.data.charts.appointments_next_14_days).toHaveLength(14)
    expect(res.data.charts.letters_by_status).toHaveLength(7)
    expect(res.data.charts.today_status_distribution).toHaveLength(6)
    expect(res.data.charts.wait_and_service_by_service).toHaveLength(2)

    const types = res.data.action_items.map((i) => i.type)
    expect(types).toContain('oldest_waiting_ticket')
    expect(types).toContain('counter_attention')
    expect(types).toContain('overdue_pickup_letters')
  })
})
