import { MemoryRouter } from 'react-router'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AdminDashboard from '../../pages/admin/Dashboard.jsx'
import * as dashboardService from '../../services/dashboardService.js'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const sampleSummary = {
  generated_at: '2026-12-03T05:00:00.000Z',
  today_date: '2026-12-03',
  is_empty: false,
  action_items: [
    {
      id: 'act-1',
      type: 'oldest_waiting_ticket',
      severity: 'warning',
      title: 'Tiket menunggu tertua P-012',
      detail: 'Informasi PMB · menunggu 18 mnt (2 tiket menunggu)',
      count: 2,
      link: '/admin/queues?status=waiting',
      cta_label: 'Lihat antrean menunggu',
    },
    {
      id: 'act-2',
      type: 'overdue_pickup_letters',
      severity: 'urgent',
      title: '1 surat siap diambil lebih dari 3 hari',
      detail: 'SRT-2026-001 belum diambil di Tata Usaha.',
      count: 1,
      link: '/admin/letters?status=ready_for_pickup',
      cta_label: 'Tinjau surat siap diambil',
    },
  ],
  today_summary: {
    waiting_count: 2,
    serving_count: 1,
    completed_today_count: 5,
    avg_wait_minutes: 9,
  },
  charts: {
    tickets_last_7_days: [
      { date: '2026-12-02', label: 'Rab 2', pmb: 12, tu: 9, other: 0, total: 21 },
      { date: '2026-12-03', label: 'Kam 3', pmb: 2, tu: 1, other: 0, total: 3 },
    ],
    today_status_distribution: [
      { status: 'waiting', count: 2 },
      { status: 'serving', count: 1 },
      { status: 'completed', count: 5 },
    ],
    wait_and_service_by_service: [
      { service_id: 'pmb', service_name: 'Informasi PMB', avg_wait_minutes: 10, avg_service_minutes: 8, sample_count: 14 },
      { service_id: 'tu', service_name: 'Tata Usaha', avg_wait_minutes: 7, avg_service_minutes: 6, sample_count: 10 },
    ],
    appointments_next_14_days: [
      { date: '2026-12-03', label: '03/12', confirmed: 2, completed: 0, cancelled: 0, total: 2 },
      { date: '2026-12-04', label: '04/12', confirmed: 1, completed: 0, cancelled: 1, total: 2 },
    ],
    letters_by_status: [
      { status: 'submitted', count: 1 },
      { status: 'ready_for_pickup', count: 2 },
    ],
  },
}

describe('Admin Dashboard (P2)', () => {
  it('merender Perlu tindakan berfilter, 4 KPI Ringkasan hari ini, dan 5 grafik SVG/CSS dengan tombol Lihat sebagai tabel', () => {
    vi.spyOn(dashboardService, 'getAdminDashboardSummary').mockReturnValue({
      ok: true,
      data: sampleSummary,
    })

    const { container } = render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>
    )

    // Panel Perlu tindakan dengan tautan filter
    const queueActionLink = screen.getByRole('link', { name: /Tiket menunggu tertua P-012/i })
    expect(queueActionLink.getAttribute('href')).toBe('/admin/queues?status=waiting')
    const letterActionLink = screen.getByRole('link', { name: /1 surat siap diambil lebih dari 3 hari/i })
    expect(letterActionLink.getAttribute('href')).toBe('/admin/letters?status=ready_for_pickup')

    // 4 angka bermakna Ringkasan hari ini
    expect(screen.getByText('TIKET MENUNGGU')).toBeDefined()
    expect(screen.getByText('SEDANG DILAYANI')).toBeDefined()
    expect(screen.getByText('SELESAI HARI INI')).toBeDefined()
    expect(screen.getByText('RATA-RATA WAKTU TUNGGU')).toBeDefined()

    // 5 grafik dalam figure + figcaption + role="img" + tombol Lihat sebagai tabel
    const figures = container.querySelectorAll('figure.chart-figure')
    expect(figures).toHaveLength(5)
    expect(container.querySelectorAll('figure.chart-figure figcaption')).toHaveLength(5)
    expect(screen.getAllByRole('img')).toHaveLength(5)

    const toggleButtons = screen.getAllByRole('button', { name: /Lihat sebagai tabel/i })
    expect(toggleButtons).toHaveLength(5)

    // Klik toggle tabel pada grafik pertama -> tampilkan tabel data yang sama
    fireEvent.click(toggleButtons[0])
    expect(screen.getByRole('button', { name: /Lihat sebagai grafik/i })).toBeDefined()
    expect(screen.getByText('Rab 2 (2026-12-02)')).toBeDefined()
  })

  it('menampilkan pesan kosong Perlu tindakan ketika tidak ada item tindakan', () => {
    vi.spyOn(dashboardService, 'getAdminDashboardSummary').mockReturnValue({
      ok: true,
      data: { ...sampleSummary, action_items: [] },
    })

    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>
    )

    expect(screen.getByText('Tidak ada yang perlu ditindak.')).toBeDefined()
  })

  it('menampilkan EmptyState tanpa angka palsu ketika is_empty true dan ErrorState saat gagal muat', () => {
    const spy = vi.spyOn(dashboardService, 'getAdminDashboardSummary').mockReturnValue({
      ok: true,
      data: { ...sampleSummary, is_empty: true, action_items: [] },
    })

    const { rerender } = render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>
    )
    expect(screen.getByText('Belum ada data operasional')).toBeDefined()

    spy.mockReturnValue({ ok: false, status: 500, message: 'Server tidak merespons.' })
    cleanup()
    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>
    )
    expect(screen.getByText('Gagal memuat dashboard Admin')).toBeDefined()
    expect(screen.getByText('Server tidak merespons.')).toBeDefined()
    void rerender
  })
})
