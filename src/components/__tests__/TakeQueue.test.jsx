import { MemoryRouter } from 'react-router'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import TakeQueue from '../../pages/public/TakeQueue.jsx'
import * as queueService from '../../services/queueService.js'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('TakeQueue public service & share rules (P1-2 & P1-3)', () => {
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

  it('menampilkan tombol Salin tautan pelacakan pada TicketCard hasil dan menyalin URL via Clipboard API', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })
    vi.spyOn(queueService, 'getActiveServices').mockReturnValue({
      ok: true,
      data: [
        { id: 'pmb', name: 'Informasi PMB', location: 'Gedung A', open: true, waiting: 2, hours: '08:00 – 16:00 WIB', requirements: 'Siapkan KTP' },
      ],
    })
    vi.spyOn(queueService, 'createQueueTicket').mockReturnValue({
      ok: true,
      data: {
        id: 'q-99',
        display_number: 'P-015',
        ticket_code: 'AB12CD34',
        service_id: 'pmb',
        service_name: 'Informasi PMB',
        location: 'Gedung A',
        status: 'waiting',
        counter_name: null,
        created_at: '2026-12-02T01:00:00.000Z',
      },
    })

    render(
      <MemoryRouter initialEntries={['/queue/pmb']}>
        <TakeQueue />
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText(/Nama Lengkap/i), { target: { value: 'Budi' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ambil antrean' }))

    const copyBtn = screen.getByRole('button', { name: /Salin tautan pelacakan/i })
    fireEvent.click(copyBtn)

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(expect.stringContaining('/track/AB12CD34'))
      expect(screen.getByText('Tautan pelacakan disalin')).toBeDefined()
    })
  })
})
