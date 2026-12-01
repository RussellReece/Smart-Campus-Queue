import { useState } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import DataTable from '../ui/DataTable.jsx'

afterEach(() => {
  cleanup()
})

describe('DataTable component (C1)', () => {
  it('merender wadah .scroll dengan role="region", tabindex=0, aria-label, header lengket, dan kolom angka rata kanan', () => {
    const { container } = render(
      <DataTable
        ariaLabel="Tabel mahasiswa bimbingan"
        columns={[
          { key: 'name', label: 'Nama' },
          { key: 'semester', label: 'Semester', numeric: true },
        ]}
        data={[{ id: '1', name: 'Andi Pratama', semester: 5 }]}
      />,
    )

    const scrollRegion = container.querySelector('.scroll')
    expect(scrollRegion).not.toBeNull()
    expect(scrollRegion.getAttribute('role')).toBe('region')
    expect(scrollRegion.getAttribute('tabindex')).toBe('0')
    expect(scrollRegion.getAttribute('aria-label')).toBe('Tabel mahasiswa bimbingan')

    const stickyHeaders = container.querySelectorAll('th.data-table-sticky-th')
    expect(stickyHeaders).toHaveLength(2)

    const numericCells = container.querySelectorAll('.cell-numeric')
    expect(numericCells).toHaveLength(2)
    expect(numericCells[1].textContent).toBe('5')
  })

  it('menampilkan pesan error saat aksi baris gagal dan mengembalikan data awal (rollback)', () => {
    function OptimisticHarness() {
      const [rows, setRows] = useState([{ id: '1', name: 'Andi', count: 1 }])
      const [actionError, setActionError] = useState('')

      function failAction(row) {
        const snapshot = rows
        setActionError('')
        setRows(rows.map((r) => (r.id === row.id ? { ...r, count: r.count + 1 } : r)))
        // Simulasi kegagalan dari service -> rollback
        const failed = true
        if (failed) {
          setRows(snapshot)
          setActionError('Gagal memperbarui data baris. Periksa koneksi lalu coba lagi.')
        }
      }

      return (
        <DataTable
          columns={[
            { key: 'name', label: 'Nama' },
            { key: 'count', label: 'Jumlah', numeric: true },
            {
              key: 'act',
              label: 'Aksi',
              render: (r) => (
                <button type="button" onClick={() => failAction(r)}>
                  Ubah
                </button>
              ),
            },
          ]}
          data={rows}
          actionError={actionError}
        />
      )
    }

    render(<OptimisticHarness />)
    expect(screen.getByText('1')).toBeDefined()

    fireEvent.click(screen.getByRole('button', { name: 'Ubah' }))
    const alert = screen.getByRole('alert')
    expect(alert.textContent).toContain('Gagal memperbarui data baris')
    expect(screen.getByText('1')).toBeDefined()
  })
})
