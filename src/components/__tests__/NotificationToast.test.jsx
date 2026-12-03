import { MemoryRouter, Route, Routes } from 'react-router'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import DashboardLayout from '../DashboardLayout.jsx'
import NotificationToast from '../ui/NotificationToast.jsx'
import StudentDashboard from '../../pages/student/Dashboard.jsx'
import { ROLE_NAVIGATION } from '../../constants/navigation.js'
import * as letterService from '../../services/letterService.js'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  sessionStorage.clear()
  localStorage.clear()
})

describe('NotificationToast & sinkronisasi lintas tab (P2)', () => {
  it('tidak hilang kurang dari 10 detik, berhenti menghitung saat hover/fokus, lalu hilang setelah dilanjutkan', () => {
    vi.useFakeTimers()
    const onDismiss = vi.fn()

    render(
      <MemoryRouter>
        <NotificationToast
          notification={{
            id: 'n-100',
            title: 'Status surat diperbarui',
            message: 'Surat siap diambil di Tata Usaha.',
            severity: 'warning',
            actionLabel: 'Ambil antrean Tata Usaha',
            actionTo: '/queue?service=tu&ref=SRT-2026-003',
          }}
          durationMs={5000} // dipaksa minimal 10000ms oleh komponen
          onDismiss={onDismiss}
        />
      </MemoryRouter>
    )

    const toast = screen.getByRole('status')
    act(() => {
      vi.advanceTimersByTime(9500)
    })
    expect(onDismiss).not.toHaveBeenCalled()

    // Hover menghentikan hitungan
    fireEvent.mouseEnter(toast)
    act(() => {
      vi.advanceTimersByTime(15000)
    })
    expect(onDismiss).not.toHaveBeenCalled()

    // Mouse leave melanjutkan hitungan sisa 500ms
    fireEvent.mouseLeave(toast)
    act(() => {
      vi.advanceTimersByTime(750)
    })
    expect(onDismiss).toHaveBeenCalledWith('n-100')
  })

  it('Admin mengubah status surat jadi ready_for_pickup -> tab Student menampilkan banner & toast via event storage dan tidak mengulang di sesi yang sama', () => {
    // Pastikan daftar awal surat & notifikasi terisi sebelum mount
    letterService.getLetters()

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

    // Tidak ada toast awal pada load pertama (baseline sudah dicatat)
    expect(screen.queryByRole('button', { name: 'Tutup pemberitahuan' })).toBeNull()

    // Simulasi Admin di tab lain mengubah SRT-2026-003 -> ready_for_pickup
    act(() => {
      letterService.updateLetterStatus('SRT-2026-003', 'ready_for_pickup', 'Silakan ambil di TU')
      window.dispatchEvent(new StorageEvent('storage', { key: 'smartcampus-notifications' }))
    })

    // Banner Student menampilkan SRT-2026-003 siap diambil & toast non-blokir muncul dengan tindakan
    expect(screen.getByText(/Surat siap diambil \(SRT-2026-003\)/i)).toBeDefined()
    const toastEl = document.querySelector('.notif-toast')
    expect(toastEl).not.toBeNull()
    expect(toastEl.textContent).toMatch(/Status surat SRT-2026-003 diperbarui/i)
    expect(toastEl.textContent).toMatch(/Ambil antrean Tata Usaha/i)

    // Bell memiliki label teks untuk pembaca layar & bisa menandai notifikasi dibaca
    const bellBtn = screen.getByRole('button', { name: /Notifikasi, \d+ belum dibaca/i })
    fireEvent.click(bellBtn)
    const markSingleBtns = screen.getAllByRole('button', { name: /Tandai dibaca/i })
    expect(markSingleBtns.length).toBeGreaterThanOrEqual(1)
    fireEvent.click(markSingleBtns[0])

    // Tutup toast, lalu picu event storage lagi -> notifikasi yang sama tidak muncul lagi di sesi ini
    fireEvent.click(screen.getByRole('button', { name: 'Tutup pemberitahuan' }))
    expect(screen.queryByRole('button', { name: 'Tutup pemberitahuan' })).toBeNull()

    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'smartcampus-notifications' }))
    })
    expect(screen.queryByRole('button', { name: 'Tutup pemberitahuan' })).toBeNull()
  })
})
