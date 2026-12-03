import { MemoryRouter } from 'react-router'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import LecturerDashboard from '../../pages/lecturer/LecturerDashboard.jsx'
import StudentDashboard from '../../pages/student/Dashboard.jsx'
import * as appointmentService from '../../services/appointmentService.js'
import * as availabilityService from '../../services/availabilityService.js'
import * as letterService from '../../services/letterService.js'
import * as notificationService from '../../services/notificationService.js'
import * as notificationSessionService from '../../services/notificationSessionService.js'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('AttentionBanner pada Dashboard Student & Lecturer (P2)', () => {
  it('Student menampilkan banner persisten untuk surat siap diambil, revisi, dan appointment dibatalkan dosen', () => {
    vi.spyOn(appointmentService, 'getAppointments').mockReturnValue([
      {
        id: 'AP-2001',
        lecturer_name: 'Dr. Budi Santoso',
        date: '2026-12-05',
        time: '10:00',
        topic: 'Bimbingan skripsi',
        status: 'cancelled_by_lecturer',
        cancel_reason: 'Rapat mendadak',
      },
    ])
    vi.spyOn(letterService, 'getLetters').mockReturnValue([
      {
        id: 'SRT-2026-010',
        type: 'Surat Keterangan Aktif Kuliah',
        purpose: 'Beasiswa',
        status: 'ready_for_pickup',
        note: 'Siap di loket TU',
        created_at: '2026-12-01T08:00:00.000Z',
      },
      {
        id: 'SRT-2026-011',
        type: 'Surat Pengantar Magang',
        purpose: 'Magang',
        status: 'revision',
        note: 'Lengkapi alamat instansi',
        created_at: '2026-12-02T08:00:00.000Z',
      },
    ])
    vi.spyOn(notificationService, 'getNotifications').mockReturnValue([])

    render(
      <MemoryRouter>
        <StudentDashboard />
      </MemoryRouter>
    )

    const pickupLink = screen.getByRole('link', { name: /Ambil antrean Tata Usaha/i })
    expect(pickupLink.getAttribute('href')).toBe('/queue?service=tu&ref=SRT-2026-010')

    const resubmitLink = screen.getByRole('link', { name: /Kirim ulang/i })
    expect(resubmitLink.getAttribute('href')).toBe('/student/letters?aksi=kirim-ulang&surat=SRT-2026-011')

    const rebookLink = screen.getByRole('link', { name: /Booking ulang/i })
    expect(rebookLink.getAttribute('href')).toBe('/student/booking')

    // Urgent items pakai role="alert", non-urgent pakai role="status"
    expect(screen.getAllByRole('alert').length).toBe(2)
    expect(screen.getAllByRole('status').length).toBeGreaterThanOrEqual(1)
  })

  it('Lecturer menampilkan banner booking baru sejak login terakhir', () => {
    vi.spyOn(notificationSessionService, 'getPreviousLoginAt').mockReturnValue('2026-12-03T01:00:00.000Z')
    vi.spyOn(appointmentService, 'getAppointments').mockReturnValue([
      {
        id: 'AP-3001',
        lecturer_id: 'LEC-001',
        student_name: 'Andi Pratama',
        nim: '2023010012',
        date: '2026-12-06',
        time: '09:30',
        topic: 'Konsultasi KRS',
        status: 'confirmed',
        status_history: [{ status: 'confirmed', at: '2026-12-03T03:00:00.000Z', note: 'Booking baru' }],
      },
    ])
    vi.spyOn(availabilityService, 'getLecturerAvailability').mockReturnValue({
      rules: [],
      exceptions: [],
      slots: [],
    })

    render(
      <MemoryRouter>
        <LecturerDashboard />
      </MemoryRouter>
    )

    expect(screen.getByText(/1 booking baru sejak login terakhir/i)).toBeDefined()
    const cta = screen.getByRole('link', { name: /Lihat appointment/i })
    expect(cta.getAttribute('href')).toBe('/lecturer/appointments')
  })
})
