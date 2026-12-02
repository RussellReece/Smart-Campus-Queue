import { MemoryRouter } from 'react-router'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Booking from '../../pages/student/Booking.jsx'
import * as appointmentService from '../../services/appointmentService.js'
import * as availabilityService from '../../services/availabilityService.js'
import * as clock from '../../utils/clock.js'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('Booking availability-driven date picker (P1-5)', () => {
  it('hanya menampilkan tanggal dengan slot tersedia (memenuhi lead time 2 jam & bebas bentrok) dan menyediakan pintasan tanggal terdekat', () => {
    vi.spyOn(clock, 'isAtLeastHoursAhead').mockImplementation(
      (dateStr, timeStr) => !(dateStr === '2026-12-03' && timeStr === '08:00'),
    )
    vi.spyOn(appointmentService, 'getAppointments').mockReturnValue([
      {
        id: 'AP-99',
        date: '2026-12-04',
        time: '09:00',
        status: 'confirmed',
      },
    ])
    vi.spyOn(availabilityService, 'getAvailableSlots').mockReturnValue([
      { id: 's1', date: '2026-12-03', day_name: 'Kamis', time: '08:00', status: 'available' }, // < 2 jam -> disaring
      { id: 's2', date: '2026-12-04', day_name: 'Jumat', time: '09:00', status: 'available' }, // bentrok -> disaring
      { id: 's3', date: '2026-12-05', day_name: 'Sabtu', time: '10:00', status: 'available' },
      { id: 's4', date: '2026-12-07', day_name: 'Senin', time: '13:00', status: 'available' },
    ])

    const { container } = render(
      <MemoryRouter>
        <Booking />
      </MemoryRouter>,
    )

    // Tidak ada input type="date" bebas
    expect(container.querySelector('input[type="date"]')).toBeNull()

    // Hanya 2 tanggal yang punya slot valid (2026-12-05 dan 2026-12-07)
    const dateRadios = container.querySelectorAll('.date-picker-grid [role="radio"]')
    expect(dateRadios).toHaveLength(2)
    expect(dateRadios[0].getAttribute('aria-label')).toContain('2026-12-05')
    expect(dateRadios[1].getAttribute('aria-label')).toContain('2026-12-07')

    // Pintasan tanggal terdekat tersedia
    const shortcut = screen.getByRole('button', { name: /Pilih tanggal tersedia terdekat: Sabtu, 2026-12-05/i })
    expect(shortcut).toBeDefined()
  })

  it('ganti dosen mereset tanggal & slot dan menampilkan pesan jelas bila dosen tidak punya jadwal', () => {
    vi.spyOn(clock, 'isAtLeastHoursAhead').mockReturnValue(true)
    vi.spyOn(appointmentService, 'getAppointments').mockReturnValue([])
    vi.spyOn(availabilityService, 'getAvailableSlots').mockImplementation((lecId) => {
      if (lecId === 'LEC-001') {
        return [{ id: 's1', date: '2026-12-05', day_name: 'Sabtu', time: '10:00', status: 'available' }]
      }
      return []
    })

    render(
      <MemoryRouter>
        <Booking />
      </MemoryRouter>,
    )

    expect(screen.getByRole('button', { name: '10:00 WIB' })).toBeDefined()

    // Pilih dosen kedua yang tidak punya jadwal
    const lecturerRadios = screen.getAllByRole('radio')
    fireEvent.click(lecturerRadios[1])

    expect(screen.getByText('Dosen belum memiliki jadwal tersedia')).toBeDefined()
    const submitBtn = screen.getByRole('button', { name: 'Konfirmasi Booking' })
    expect(submitBtn.disabled).toBe(true)
  })
})
