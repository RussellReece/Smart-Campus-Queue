import { MemoryRouter, Route, Routes } from 'react-router'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import DashboardLayout from '../DashboardLayout.jsx'
import { ROLE_NAVIGATION } from '../../constants/navigation.js'
import LecturerDashboard from '../../pages/lecturer/LecturerDashboard.jsx'
import StudentDashboard from '../../pages/student/Dashboard.jsx'
import * as appointmentService from '../../services/appointmentService.js'
import * as letterService from '../../services/letterService.js'
import { recordPortalLogin } from '../../services/notificationSessionService.js'
import { shiftDateString, todayDateString } from '../../utils/clock.js'

function setVisibility(state) {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    value: state,
  })
}

// Simulasi mutasi dari tab lain: menulis ke localStorage tanpa custom event tab yang sama,
// lalu memicu event browser `storage` seperti perilaku nyata lintas tab.
function simulateCrossTabMutation(key, mutator) {
  const current = JSON.parse(localStorage.getItem(key) || '[]')
  const next = mutator(current)
  localStorage.setItem(key, JSON.stringify(next))
  window.dispatchEvent(new StorageEvent('storage', { key }))
}

afterEach(() => {
  cleanup()
  setVisibility('visible')
  vi.restoreAllMocks()
  sessionStorage.clear()
  localStorage.clear()
})

describe('UAT 10.10 Regresi — Banner Student & Lecturer (P2-FIX)', () => {
  it('10.10a: Admin ubah surat jadi revision di tab lain saat tab Student tersembunyi -> banner muncul tanpa reload', () => {
    letterService.getLetters()
    setVisibility('visible')

    render(
      <MemoryRouter>
        <StudentDashboard />
      </MemoryRouter>
    )

    // Simulasi user pindah ke Tab 2 (Admin) sehingga Tab 1 (Student) tersembunyi
    setVisibility('hidden')
    act(() => {
      simulateCrossTabMutation('smartcampus-letters', (list) =>
        list.map((l) =>
          l.id === 'SRT-2026-003'
            ? { ...l, status: 'revision', note: 'Lengkapi semester aktif' }
            : l
        )
      )
    })

    const bannerRegion = screen.getByRole('region', { name: 'Pemberitahuan penting' })
    expect(within(bannerRegion).getByText(/Surat perlu revisi \(SRT-2026-003\)/i)).toBeDefined()
    const cta = within(bannerRegion).getAllByRole('link', { name: /Kirim ulang/i })[0]
    expect(cta.getAttribute('href')).toContain('/student/letters?aksi=kirim-ulang&surat=')
  })

  it('10.10b: Lecturer batalkan appointment di tab lain saat tab Student tersembunyi -> banner urgent muncul dan tetap tampil setelah toast ditutup', () => {
    appointmentService.getAppointments()
    setVisibility('visible')

    render(
      <MemoryRouter initialEntries={['/student/dashboard']}>
        <Routes>
          <Route
            path="/student"
            element={
              <DashboardLayout
                title={ROLE_NAVIGATION.student.title}
                menus={ROLE_NAVIGATION.student.menus}
                userName="Andi Pratama"
                role="student"
              />
            }
          >
            <Route path="dashboard" element={<StudentDashboard />} />
          </Route>
        </Routes>
      </MemoryRouter>
    )

    setVisibility('hidden')
    act(() => {
      simulateCrossTabMutation('smartcampus-appointments', (list) =>
        list.map((a) =>
          a.id === 'AP-1042'
            ? {
                ...a,
                status: 'cancelled_by_lecturer',
                cancel_reason: 'Jadwal rapat fakultas mendadak',
              }
            : a
        )
      )
      simulateCrossTabMutation('smartcampus-notifications', (list) => [
        {
          id: 'notif-cancel-cross-tab',
          title: 'Appointment dibatalkan dosen',
          message: 'Dr. Budi Santoso membatalkan jadwal. Alasan: Jadwal rapat fakultas mendadak',
          type: 'warning',
          read_at: null,
          created_at: new Date().toISOString(),
        },
        ...list,
      ])
    })

    const bannerRegion = screen.getByRole('region', { name: 'Pemberitahuan penting' })
    expect(within(bannerRegion).getByText(/Appointment AP-1042 dibatalkan dosen/i)).toBeDefined()
    const rebookLink = within(bannerRegion).getByRole('link', { name: /Booking ulang/i })
    expect(rebookLink.getAttribute('href')).toBe('/student/booking')

    // Jika toast ditutup, banner persisten harus tetap tampil
    const closeBtn = screen.queryByRole('button', { name: 'Tutup pemberitahuan' })
    if (closeBtn) {
      fireEvent.click(closeBtn)
    }
    expect(within(bannerRegion).getByText(/Appointment AP-1042 dibatalkan dosen/i)).toBeDefined()
  })

  it('10.10c: Student buat booking baru (sebelum atau sesudah login pertama Lecturer) -> banner Lecturer tampil tanpa reload dan tidak menghitung seed lama', () => {
    const futureDate = shiftDateString(todayDateString(), 3)
    setVisibility('visible')

    // Kasus 1: Student booking sebelum Lecturer login pertama kali (tidak ada smartcampus-last-login-lecturer sebelumnya)
    const created = appointmentService.createAppointment({
      slotId: `LEC-001|${futureDate}|10:00`,
      lecturerId: 'LEC-001',
      lecturerName: 'Dr. Budi Santoso',
      date: futureDate,
      time: '10:00',
      topic: 'Review Bab 1 Skripsi',
    })
    expect(created.ok).toBe(true)

    recordPortalLogin('lecturer')

    render(
      <MemoryRouter>
        <LecturerDashboard />
      </MemoryRouter>
    )

    expect(screen.getByText(/1 booking baru sejak login terakhir/i)).toBeDefined()
    const cta = screen.getByRole('link', { name: /Lihat appointment/i })
    expect(cta.getAttribute('href')).toBe('/lecturer/appointments')

    // Kasus 2: Tanpa key last-login-lecturer, booking baru dari tab Student saat tab Lecturer tersembunyi tetap terdeteksi
    cleanup()
    localStorage.clear()
    appointmentService.getAppointments()

    render(
      <MemoryRouter>
        <LecturerDashboard />
      </MemoryRouter>
    )
    expect(screen.queryByText(/booking baru sejak login terakhir/i)).toBeNull()

    setVisibility('hidden')
    act(() => {
      simulateCrossTabMutation('smartcampus-appointments', (list) => [
        {
          id: 'AP-9901',
          slot_id: `LEC-001|${futureDate}|10:30`,
          student_id: 'STU-001',
          student_name: 'Andi Pratama',
          nim: '2023010012',
          lecturer_id: 'LEC-001',
          lecturer_name: 'Dr. Budi Santoso',
          date: futureDate,
          time: '10:30',
          topic: 'Bimbingan KRS',
          status: 'confirmed',
          status_history: [{ status: 'confirmed', at: new Date().toISOString(), note: 'Booking baru' }],
        },
        ...list,
      ])
    })

    expect(screen.getByText(/1 booking baru sejak login terakhir/i)).toBeDefined()
  })
})
