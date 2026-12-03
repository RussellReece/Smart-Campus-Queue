import { MemoryRouter, Route, Routes } from 'react-router'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import RequireRole from '../auth/RequireRole.jsx'
import DashboardLayout from '../DashboardLayout.jsx'
import { ROLE_NAVIGATION } from '../../constants/navigation.js'
import StudentDashboard from '../../pages/student/Dashboard.jsx'
import LetterRequests from '../../pages/student/LetterRequests.jsx'
import MyAppointments from '../../pages/student/MyAppointments.jsx'
import * as appointmentService from '../../services/appointmentService.js'
import { setDemoUser } from '../../services/authService.js'
import * as letterService from '../../services/letterService.js'

function setVisibility(state) {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    value: state,
  })
}

function simulateCrossTabMutation(key, mutator) {
  const current = JSON.parse(localStorage.getItem(key) || '[]')
  const next = mutator(current)
  localStorage.setItem(key, JSON.stringify(next))
  window.dispatchEvent(new StorageEvent('storage', { key }))
}

function renderStudentApp(initialPath = '/student/letters') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route
          path="/student"
          element={
            <RequireRole role="student">
              <DashboardLayout
                title={ROLE_NAVIGATION.student.title}
                menus={ROLE_NAVIGATION.student.menus}
                userName="Andi Pratama"
                role="student"
              />
            </RequireRole>
          }
        >
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="letters" element={<LetterRequests />} />
          <Route path="appointments" element={<MyAppointments />} />
        </Route>
      </Routes>
    </MemoryRouter>
  )
}

afterEach(() => {
  cleanup()
  setVisibility('visible')
  vi.restoreAllMocks()
  sessionStorage.clear()
  localStorage.clear()
})

describe('UAT 10.10a/d/e Regresi — Deep link, polling halaman Student, & guard sesi (P2-FIX-2)', () => {
  it('(1) Tab di /student/letters: surat berubah ke revision via storage tab lain -> klik aksi toast memperbarui daftar dan membuka formulir kirim ulang dengan fokus', () => {
    setDemoUser({ id: 'STU-001', name: 'Andi Pratama', role: 'student' })
    letterService.getLetters()
    setVisibility('visible')

    renderStudentApp('/student/letters')

    // Simulasi Admin di tab lain mengubah SRT-2026-003 menjadi revision saat tab Student hidden
    setVisibility('hidden')
    act(() => {
      simulateCrossTabMutation('smartcampus-letters', (list) =>
        list.map((l) =>
          l.id === 'SRT-2026-003'
            ? { ...l, status: 'revision', note: 'Lengkapi data semester aktif' }
            : l
        )
      )
      simulateCrossTabMutation('smartcampus-notifications', (list) => [
        {
          id: 'notif-rev-003',
          title: 'Status surat SRT-2026-003 diperbarui',
          message: 'Transkrip Nilai Sementara kini berstatus revision. Catatan: Lengkapi data semester aktif',
          type: 'info',
          read_at: null,
          created_at: new Date().toISOString(),
        },
        ...list,
      ])
    })

    // Toast muncul dengan tombol "Kirim ulang"
    const toastEl = document.querySelector('.notif-toast')
    expect(toastEl).not.toBeNull()
    const toastAction = toastEl.querySelector('a')
    expect(toastAction).not.toBeNull()

    fireEvent.click(toastAction)

    // Formulir kirim ulang untuk SRT-2026-003 harus terbuka & textarea mendapat fokus
    expect(screen.getByText(/Kirim Ulang Revisi — SRT-2026-003/i)).toBeDefined()
    const revisionTextarea = document.getElementById('revision-purpose')
    expect(revisionTextarea).not.toBeNull()
    expect(document.activeElement).toBe(revisionTextarea)
  })

  it('(2) Dari /student/dashboard: klik "Kirim ulang" pada banner -> tiba di /student/letters dengan kontrol kirim ulang terbuka siap dipakai', () => {
    setDemoUser({ id: 'STU-001', name: 'Andi Pratama', role: 'student' })
    letterService.getLetters()

    renderStudentApp('/student/dashboard')

    const bannerCta = screen.getByRole('link', { name: /Kirim ulang/i })
    expect(bannerCta.getAttribute('href')).toContain('/student/letters?aksi=kirim-ulang&surat=SRT-2026-002')

    fireEvent.click(bannerCta)

    expect(screen.getByText(/Kirim Ulang Revisi — SRT-2026-002/i)).toBeDefined()
    const revisionTextarea = document.getElementById('revision-purpose')
    expect(revisionTextarea).not.toBeNull()
    expect(document.activeElement).toBe(revisionTextarea)
  })

  it('(3) Sesi tertimpa peran Admin dari tab lain: menampilkan peringatan sesi berubah yang jelas dan aksi toast tetap bereaksi (bukan diam tanpa reaksi)', () => {
    setDemoUser({ id: 'STU-001', name: 'Andi Pratama', role: 'student' })
    letterService.getLetters()

    renderStudentApp('/student/letters')

    // Tab 2 login sebagai Admin (menimpa smartcampus-auth-user) lalu ubah SRT-2026-003 ke revision
    act(() => {
      setDemoUser({ id: 'ADM-001', name: 'Jordan Davis', role: 'admin' })
      window.dispatchEvent(new StorageEvent('storage', { key: 'smartcampus-auth-user' }))
      simulateCrossTabMutation('smartcampus-letters', (list) =>
        list.map((l) =>
          l.id === 'SRT-2026-003'
            ? { ...l, status: 'revision', note: 'Perlu lampiran keterangan' }
            : l
        )
      )
      simulateCrossTabMutation('smartcampus-notifications', (list) => [
        {
          id: 'notif-rev-admin-overwrite',
          title: 'Status surat SRT-2026-003 diperbarui',
          message: 'Surat kini berstatus revision.',
          type: 'info',
          read_at: null,
          created_at: new Date().toISOString(),
        },
        ...list,
      ])
    })

    // Peringatan jelas tentang perubahan sesi peran di tab lain
    expect(screen.getByText(/Sesi demo di tab lain berubah menjadi admin/i)).toBeDefined()
    expect(screen.getByRole('link', { name: /Masuk ulang sebagai Mahasiswa/i })).toBeDefined()

    // Klik aksi toast juga tetap bereaksi membuka formulir revisi (tidak diam)
    const toastAction = document.querySelector('.notif-toast a')
    expect(toastAction).not.toBeNull()
    fireEvent.click(toastAction)
    expect(screen.getByText(/Kirim Ulang Revisi — SRT-2026-003/i)).toBeDefined()
  })

  it('(4) UAT 10.10e: MyAppointments memperbarui status dibatalkan dosen secara langsung lewat storage tanpa reload', () => {
    setDemoUser({ id: 'STU-001', name: 'Andi Pratama', role: 'student' })
    appointmentService.getAppointments()

    renderStudentApp('/student/appointments')
    expect(screen.queryByText(/Alasan dosen: Rapat senat mendadak/i)).toBeNull()

    setVisibility('hidden')
    act(() => {
      simulateCrossTabMutation('smartcampus-appointments', (list) =>
        list.map((a) =>
          a.id === 'AP-1042'
            ? {
                ...a,
                status: 'cancelled_by_lecturer',
                cancel_reason: 'Rapat senat mendadak',
              }
            : a
        )
      )
    })

    expect(screen.getByText(/Alasan dosen: Rapat senat mendadak/i)).toBeDefined()
  })

  it('(5) Deep link pada surat yang sudah bukan revision menampilkan pesan jelas (bukan diam), dan klik ulang route yang sama membuka modal kembali', () => {
    setDemoUser({ id: 'STU-001', name: 'Andi Pratama', role: 'student' })
    letterService.getLetters()

    // SRT-2026-001 berstatus ready_for_pickup (bukan revision)
    renderStudentApp('/student/letters?aksi=kirim-ulang&surat=SRT-2026-001')
    expect(screen.getAllByText(/Surat SRT-2026-001 ini tidak lagi perlu direvisi\./i).length).toBeGreaterThanOrEqual(1)

    // Uji klik ulang deep link pada route yang sama (SRT-2026-002 berstatus revision)
    cleanup()
    renderStudentApp('/student/letters?aksi=kirim-ulang&surat=SRT-2026-002')
    expect(screen.getByText(/Kirim Ulang Revisi — SRT-2026-002/i)).toBeDefined()

    // Tutup modal lalu picu aksi yang sama lewat Bell
    fireEvent.click(screen.getByRole('button', { name: 'Batal' }))
    expect(screen.queryByText(/Kirim Ulang Revisi — SRT-2026-002/i)).toBeNull()

    act(() => {
      simulateCrossTabMutation('smartcampus-notifications', (list) => [
        {
          id: 'notif-reclick-002',
          title: 'Status surat SRT-2026-002 diperbarui',
          message: 'Surat perlu revision lagi.',
          type: 'info',
          read_at: null,
          created_at: new Date().toISOString(),
        },
        ...list,
      ])
    })

    const toastAction = document.querySelector('.notif-toast a')
    expect(toastAction).not.toBeNull()
    fireEvent.click(toastAction)
    expect(screen.getByText(/Kirim Ulang Revisi — SRT-2026-002/i)).toBeDefined()
  })
})
