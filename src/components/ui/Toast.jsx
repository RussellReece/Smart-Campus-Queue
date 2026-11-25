import { X } from 'lucide-react'

export default function Toast({ message, onClose }) {
  if (!message) return null
  return (
    <div className="toast-banner" role="status" aria-live="polite">
      <span>{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pemberitahuan"
          style={{
            background: 'transparent',
            border: 0,
            color: 'inherit',
            display: 'grid',
            placeItems: 'center',
            padding: 'var(--space-1)',
          }}
        >
          <X size={15} />
        </button>
      )}
    </div>
  )
}
