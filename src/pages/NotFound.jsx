import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'

export default function NotFound() {
  return (
    <main className="public-page section-shell" style={{ textAlign: 'center' }}>
      <div className="ticket-confirmation">
        <span className="eyebrow">404 · HALAMAN TIDAK DITEMUKAN</span>
        <h2>Halaman ini tidak tersedia.</h2>
        <p>Periksa kembali alamat yang Anda buka atau kembali ke beranda Smart Campus.</p>
        <div style={{ marginTop: 'var(--space-5)' }}>
          <Link to="/" className="button button-primary">
            <ArrowLeft size={16} /> Kembali ke beranda
          </Link>
        </div>
      </div>
    </main>
  )
}
