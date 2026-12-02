import { MemoryRouter } from 'react-router'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import TakeQueue from '../../pages/public/TakeQueue.jsx'
import * as queueService from '../../services/queueService.js'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('TakeQueue public service rules (P1-2)', () => {
  it('hanya menampilkan Informasi PMB dan Tata Usaha, menolak ?service= tidak dikenal dengan pesan jelas, dan tidak memiliki input NIM', () => {
    vi.spyOn(queueService, 'getActiveServices').mockReturnValue({
      ok: true,
      data: [
        { id: 'pmb', name: 'Informasi PMB', location: 'Gedung A', open: true, waiting: 2, hours: '08:00 – 16:00 WIB', requirements: 'Siapkan KTP' },
        { id: 'tu', name: 'Tata Usaha', location: 'Gedung B', open: true, waiting: 1, hours: '08:00 – 16:00 WIB', requirements: 'Siapkan KTM' },
        { id: 'advising', name: 'Academic advising', location: 'Room 204', open: true, waiting: 3 },
      ],
    })

    const { container } = render(
      <MemoryRouter initialEntries={['/queue?service=advising&ref=SRT-2026-001']}>
        <TakeQueue />
      </MemoryRouter>,
    )

    const radios = screen.getAllByRole('radio')
    expect(radios).toHaveLength(2)
    expect(container.textContent).not.toContain('Academic advising')
    expect(screen.getByText(/Layanan "advising" tidak tersedia untuk antrean publik/i)).toBeDefined()
    expect(screen.getByText(/SRT-2026-001/)).toBeDefined()
    expect(container.querySelector('input[name="nim"]')).toBeNull()
    expect(screen.queryByLabelText(/NIM/i)).toBeNull()
  })
})
