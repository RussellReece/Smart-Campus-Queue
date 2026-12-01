import { MemoryRouter } from 'react-router'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Home from '../../pages/public/Home.jsx'
import * as queueService from '../../services/queueService.js'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('Home dynamic services rendering (F3)', () => {
  it('merender 1 layanan tanpa slot kosong atau placeholder', () => {
    vi.spyOn(queueService, 'getActiveServices').mockReturnValue({
      ok: true,
      data: [
        { id: 'pmb', name: 'Informasi PMB', location: 'Gedung A', open: true, waiting: 3, hours: '08:00 – 16:00 WIB' },
      ],
    })

    const { container } = render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    )

    const cards = container.querySelectorAll('.services-pair-grid .service-featured-block')
    expect(cards).toHaveLength(1)
    expect(screen.getAllByText('Informasi PMB').length).toBeGreaterThanOrEqual(1)
  })

  it('merender 3 layanan dinamis dan menonaktifkan tombol dengan alasan teks saat layanan tutup', () => {
    vi.spyOn(queueService, 'getActiveServices').mockReturnValue({
      ok: true,
      data: [
        { id: 'pmb', name: 'Informasi PMB', location: 'Gedung A', open: true, waiting: 2, hours: '08:00 – 16:00 WIB' },
        { id: 'tu', name: 'Tata Usaha', location: 'Gedung B', open: true, waiting: 1, hours: '08:00 – 16:00 WIB' },
        { id: 'fin', name: 'Keuangan', location: 'Gedung C', open: false, waiting: 0, hours: '08:00 – 16:00 WIB' },
      ],
    })

    const { container } = render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    )

    const cards = container.querySelectorAll('.services-pair-grid .service-featured-block')
    expect(cards).toHaveLength(3)
    const closedBtn = screen.getByRole('button', { name: /Loket tutup/i })
    expect(closedBtn.disabled).toBe(true)
  })
})
