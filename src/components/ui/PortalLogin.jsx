import { ArrowLeft, ArrowRight, GraduationCap, LockKeyhole, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { demoUsers } from '../../mocks/userData.js'
import { setDemoUser } from '../../services/authService.js'

const roleCopy = {
  student: { label: 'Mahasiswa', title: 'Student Portal', path: '/student/dashboard' },
  lecturer: { label: 'Dosen', title: 'Lecturer Portal', path: '/lecturer/dashboard' },
  admin: { label: 'Administrator', title: 'Admin Portal', path: '/admin/dashboard' },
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
    const user = demoUsers.find((item) => item.role === role && item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password)
    if (!user) {
      setError('Email atau kata sandi tidak sesuai dengan akun demo.')
      return
    }

    setDemoUser({ id: user.id, name: user.name, role: user.role })
    navigate(copy.path)
  }

  return (
    <main className="login-page">
      <section className="login-aside">
        <Link className="brand login-brand" to="/"><span className="brand-mark"><GraduationCap size={21} /></span><span>Smart<span className="brand-light">Campus</span></span></Link>
        <div className="login-aside-content">
          <span className="eyebrow">SMART CAMPUS SERVICE</span>
          <h1>Campus life,<br />made a little<br /><span>simpler.</span></h1>
          <p>Akses fitur dan layanan kampus melalui portal {copy.label} Smart Campus.</p>
        </div>
        <span className="login-aside-footer">SMART CAMPUS · {copy.label.toUpperCase()}</span>
      </section>
      <section className="login-form-side">
        <Link to="/" className="back-home"><ArrowLeft size={15} /> Kembali ke beranda</Link>
        <div className="login-form-wrap">
          <div className="login-form-heading"><span className="eyebrow">MODE DEMO · SELAMAT DATANG</span><h2>Masuk ke<br />{copy.title}.</h2><p>Mode demo: gunakan akun uji yang tersedia untuk melanjutkan.</p></div>
          <form onSubmit={signIn}>
            <label className="field-label">Email<span className="input-with-icon"><Mail size={17} /><input type="email" placeholder={demoUser.email} value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required /></span></label>
            <label className="field-label">Kata sandi<span className="input-with-icon"><LockKeyhole size={17} /><input type="password" placeholder="Masukkan kata sandi" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></span></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button type="submit" className="button button-primary login-submit">Masuk <ArrowRight size={16} /></button>
          </form>
          <p className="demo-note">Akun demo: {demoUser.email} · {demoUser.password}</p>
        </div>
        <div className="login-bottom-note">Butuh akses lain? <Link to={`/${role === 'student' ? 'lecturer' : 'student'}/login`}>Buka portal lain</Link></div>
      </section>
    </main>
  )
}
