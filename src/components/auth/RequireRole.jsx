import { ShieldAlert } from 'lucide-react'
import { Link, Navigate } from 'react-router'
import { getDemoUser } from '../../services/authService.js'

export default function RequireRole({ role, children }) {
  const user = getDemoUser()

  if (!user) {
    return <Navigate to={`/${role}/login`} replace />
  }

  if (user.role !== role) {
    return (
      <main className="public-page section-shell" style={{ textAlign: 'center', paddingTop: 'var(--space-14)' }}>
        <div className="ticket-confirmation">
          <div className="success-icon" style={{ background: 'var(--color-danger-bg)', color: 'var(--color-danger)' }}>
            <ShieldAlert size={24} />
          </div>
          <span className="eyebrow">403 — AKSES DITOLAK</span>
          <h2>Peran tidak sesuai</h2>
          <p>
            Anda sedang masuk sebagai <strong>{user.role}</strong>, sedangkan halaman ini khusus untuk{' '}
            <strong>{role}</strong>.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'center', marginTop: 'var(--space-5)' }}>
            <Link className="button button-primary" to={`/${user.role}/dashboard`}>
              Ke Dashboard Saya
            </Link>
            <Link className="button button-outline" to={`/${role}/login`}>
              Masuk sebagai {role}
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return children
}
