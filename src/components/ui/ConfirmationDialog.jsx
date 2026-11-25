import Modal from './Modal.jsx'
import Button from './Button.jsx'

export default function ConfirmationDialog({
  open,
  onClose,
  onConfirm,
  title = 'Konfirmasi Tindakan',
  description,
  confirmLabel = 'Ya, Lanjutkan',
  cancelLabel = 'Batal',
  variant = 'danger',
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={variant} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p style={{ margin: 0, color: 'var(--color-ink-muted)', lineHeight: 1.6 }}>
        {description}
      </p>
    </Modal>
  )
}
