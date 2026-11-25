import { RefreshCw } from 'lucide-react'
import Button from './Button.jsx'

export default function ErrorState({
  title = 'Terjadi kesalahan',
  description = 'Gagal memuat data. Silakan coba lagi beberapa saat.',
  onRetry,
  illustration,
}) {
  return (
    <div className="error-state" role="alert">
      {illustration}
      <h2>{title}</h2>
      <p>{description}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          <RefreshCw size={15} /> Coba lagi
        </Button>
      )}
    </div>
  )
}
