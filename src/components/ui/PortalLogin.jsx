import { ArrowLeft, ArrowRight, GraduationCap } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Field from './Field.jsx'
import { demoUsers } from '../../mocks/userData.js'
import { setDemoUser } from '../../services/authService.js'
import { recordPortalLogin } from '../../services/notificationSessionService.js'

const roleCopy = {
  student: { label: 'Mahasiswa', title: 'Portal Mahasiswa', path: '/student/dashboard' },
  lecturer: { label: 'Dosen', title: 'Portal Dosen', path: '/lecturer/dashboard' },
  admin: { label: 'Administrator', title: 'Portal Admin', path: '/admin/dashboard' },
}

export default function PortalLogin({ role }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const copy = roleCopy[role]
  const demoUser = demoUsers.find((user) => user.role === role)

  function signIn(event) {
    event.preventDefault()
    const user = demoUsers.find(
      (item) =>
        item.role === role &&
        item.email.toLowerCase() === email.trim().toLowerCase() &&
        item.password === password
    )
    if (!user) {
      setError(`Email atau kata sandi tidak cocok. Gunakan akun demo ${demoUser.email}.`)
      return
    }

    setDemoUser({ id: user.id, name: user.name, role: user.role })
    recordPortalLogin(user.role)
    navigate(copy.path)
  }

  return (
    <main className="login-page">
      <section className="login-aside">
        <Link className="brand login-brand" to="/">
          <span className="brand-mark">
            <GraduationCap size={21} />
          </span>
          <span>
            Smart<span className="brand-light">Campus</span>
          </span>
        </Link>
        <div className="login-aside-content">
          <span className="eyebrow">LAYANAN TERPADU KAMPUS</span>
          <h1>Antrean loket, bimbingan, dan surat aktif dalam satu tempat.</h1>
          <p>Masuk ke {copy.title} untuk mengelola jadwal bimbingan dan layanan akademik Anda.</p>
        </div>
        <span className="login-aside-footer">SMART CAMPUS · {copy.label.toUpperCase()}</span>
      </section>
      <section className="login-form-side">
        <Link to="/" className="back-home">
          <ArrowLeft size={15} /> Kembali ke beranda
        </Link>
        <div className="login-form-wrap">
          <div className="login-form-heading">
            <span className="eyebrow">MODE DEMO · {copy.label.toUpperCase()}</span>
            <h2>Masuk ke {copy.title}</h2>
            <p>Gunakan akun uji di bawah untuk mencoba fitur peran {copy.label}.</p>
          </div>
          <form onSubmit={signIn} noValidate>
            <Field
              id={`login-email-${role}`}
              label="Alamat Email"
              hint={`Contoh akun demo: ${demoUser.email}`}
              error={error}
            >
              <input
                id={`login-email-${role}`}
                type="email"
                placeholder={demoUser.email}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                aria-describedby={error ? `login-email-${role}-error` : `login-email-${role}-hint`}
                required
              />
            </Field>
            <Field
              id={`login-password-${role}`}
              label="Kata Sandi"
              hint={`Kata sandi demo: ${demoUser.password}`}
            >
              <input
                id={`login-password-${role}`}
                type="password"
                placeholder="Masukkan kata sandi"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                aria-describedby={`login-password-${role}-hint`}
                required
              />
            </Field>
            <button type="submit" className="button button-primary login-submit">
              Masuk ke {copy.title} <ArrowRight size={16} />
            </button>
          </form>
          <p className="demo-note">
            Akun demo: <strong>{demoUser.email}</strong> · Sandi: <strong>{demoUser.password}</strong>
          </p>
        </div>
        <div className="login-bottom-note">
          Peran lain:{' '}
          <Link to="/student/login">Mahasiswa</Link> ·{' '}
          <Link to="/lecturer/login">Dosen</Link> ·{' '}
          <Link to="/admin/login">Admin</Link>
        </div>
      </section>
    </main>
  )
}
