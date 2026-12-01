import { MemoryRouter } from 'react-router'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import LecturerAppointments from '../../pages/lecturer/LecturerAppointments.jsx'
import * as appointmentService from '../../services/appointmentService.js'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('LecturerAppointments rules (C1)', () => {
  it('hanya menampilkan aksi Selesaikan dan Batalkan; tidak ada tombol Terima atau Tolak', () => {
    vi.spyOn(appointmentService, 'getAppointments').mockReturnValue([
      {
        id: 'AP-1042',
        student_name: 'Andi Pratama',
        nim: '2023010012',
        date: '2026-12-05',
        time: '10:30',
        topic: 'Perencanaan mata kuliah',
        status: 'confirmed',
      },
    ])

    const { container } = render(
      <MemoryRouter>
        <LecturerAppointments />
      </MemoryRouter>,
    )

    expect(screen.getByRole('button', { name: 'Selesaikan' })).toBeDefined()
    expect(screen.getByRole('button', { name: 'Batalkan' })).toBeDefined()
    expect(container.textContent).not.toMatch(/\b(Terima|Tolak)\b/i)
    expect(container.textContent).not.toContain('KODE LACAK')
  })

  it('membatalkan appointment tanpa alasan ditolak dengan pesan error wajib diisi', () => {
    vi.spyOn(appointmentService, 'getAppointments').mockReturnValue([
      {
        id: 'AP-1042',
        student_name: 'Andi Pratama',
        nim: '2023010012',
        date: '2026-12-05',
        time: '10:30',
        topic: 'Perencanaan mata kuliah',
        status: 'confirmed',
      },
    ])
    const cancelSpy = vi.spyOn(appointmentService, 'cancelAppointmentByLecturer')

    render(
      <MemoryRouter>
        <LecturerAppointments />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Batalkan' }))
    fireEvent.click(screen.getByRole('button', { name: 'Batalkan & Beri Tahu' }))

    expect(cancelSpy).not.toHaveBeenCalled()
    expect(screen.getByRole('alert').textContent).toContain('Alasan pembatalan wajib diisi')
  })
})
