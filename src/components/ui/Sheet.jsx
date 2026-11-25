import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function Sheet({
  open,
  onClose,
  title = 'Menu',
  returnFocusRef,
  children,
}) {
  const sheetRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusables = sheetRef.current?.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])')
    if (focusables?.length) {
      focusables[0].focus()
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.()
        return
      }
      if (e.key === 'Tab' && focusables?.length) {
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', onKeyDown)
    const triggerEl = returnFocusRef?.current

    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKeyDown)
      triggerEl?.focus()
    }
  }, [open, onClose, returnFocusRef])

  if (!open) return null

  return (
    <>
      <button
        type="button"
        className="sheet-scrim"
        aria-label="Tutup menu"
        tabIndex={-1}
        onClick={onClose}
      />
      <nav
        ref={sheetRef}
        id="navigation-sheet"
        className="sheet-panel"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="sheet-header">
          <strong className="brand">{title}</strong>
          <button
            type="button"
            className="button button-outline"
            style={{ minWidth: 'var(--target-min)', padding: 0 }}
            aria-label="Tutup menu"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </nav>
    </>
  )
}
