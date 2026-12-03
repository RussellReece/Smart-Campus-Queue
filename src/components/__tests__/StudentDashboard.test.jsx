import { MemoryRouter } from 'react-router'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Dashboard from '../../pages/student/Dashboard.jsx'
import * as appointmentService from '../../services/appointmentService.js'
import * as letterService from '../../services/letterService.js'
import * as notificationService from '../../services/notificationService.js'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('Student Dashboard (C1)', () => {
  it('menampilkan EmptyState dengan tindakan saat data appointment dan surat kosong', () => {
    vi.spyOn(appointmentService, 'getAppointments').mockReturnValue([])
    vi.spyOn(letterService, 'getLetters').mockReturnValue([])
    vi.spyOn(notificationService, 'getNotifications').mockReturnValue([])

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>,
    )

    expect(screen.getByText('Belum ada appointment aktif')).toBeDefined()
    expect(screen.getByText('Belum ada pengajuan surat')).toBeDefined()
    expect(screen.getByText('Semua notifikasi sudah dibaca')).toBeDefined()
    expect(screen.getAllByRole('link', { name: /Booking dosen/i }).length).toBeGreaterThanOrEqual(1)
    expect(screen.getByRole('link', { name: /Ajukan surat/i })).toBeDefined()
  })

  it('menampilkan AppointmentCard, StatusBadge surat terakhir, dan jumlah notifikasi belum dibaca dari service', () => {
    vi.spyOn(appointmentService, 'getAppointments').mockReturnValue([
      {
        id: 'AP-1042',
        date: '2026-12-05',
        time: '10:30',
        lecturer_name: 'Dr. Budi Santoso',
        topic: 'Bimbingan KRS',
        status: 'confirmed',
      },
    ])
    vi.spyOn(letterService, 'getLetters').mockReturnValue([
      {
        id: 'SRT-2026-001',
        type: 'Surat Keterangan Aktif Kuliah',
        purpose: 'Pengajuan beasiswa',
        status: 'ready_for_pickup',
        note: 'Siap diambil di TU',
        created_at: '2026-12-01T02:00:00.000Z',
      },
    ])
    vi.spyOn(notificationService, 'getNotifications').mockReturnValue([
      {
        id: 'n-1',
        title: 'Surat Siap Diambil',
        message: 'Silakan ambil surat di Tata Usaha.',
        read_at: null,
        created_at: '2026-12-01T03:00:00.000Z',
      },
    ])

    const { container } = render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>,
    )

    expect(screen.getByText('AP-1042')).toBeDefined()
    expect(container.textContent).not.toContain('KODE LACAK')
    expect(screen.getAllByText(/Surat Keterangan Aktif Kuliah/i).length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Surat Siap Diambil')).toBeDefined()
  })
})
