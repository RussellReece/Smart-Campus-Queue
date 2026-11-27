import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import BoardPanggil from '../ui/BoardPanggil.jsx'

afterEach(() => {
  cleanup()
})

describe('BoardPanggil component', () => {
  it('13. BoardPanggil merender nomor per karakter di dalam .flap dan memiliki aria-live="polite"', () => {
    const { container } = render(
      <BoardPanggil
        items={[{ id: '1', loket: 'Loket 1', service: 'Informasi PMB', number: 'P-012', status: 'called' }]}
        highlightIndex={0}
      />,
    )

    const liveRegion = container.querySelector('[aria-live="polite"]')
    expect(liveRegion).not.toBeNull()

    const flapChars = container.querySelectorAll('.flap > span')
    expect(flapChars).toHaveLength(5)
    expect([...flapChars].map((el) => el.textContent).join('')).toBe('P-012')
  })
})
