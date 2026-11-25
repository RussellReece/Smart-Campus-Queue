import { ArrowLeft, ArrowRight, GraduationCap, LockKeyhole, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  function signIn(event) {
    event.preventDefault()
    navigate('/student')
  }

  return (
    <main className="login-page">
      <div className="login-aside">
        <Link className="brand login-brand" to="/"><span className="brand-mark"><GraduationCap size={21} /></span><span>campus<span className="brand-light">flow</span></span></Link>
        <div className="login-aside-content"><span className="eyebrow">YOUR CAMPUS, IN STEP</span><h1>A little less<br />waiting. A lot<br />more <span>living.</span></h1><p>Your campus day has enough going on. Let us make the admin part easier.</p><div className="login-aside-note"><span>✳</span> One place for queues, appointments, and student support.</div></div>
        <span className="login-aside-footer">CAMPUSFLOW · STUDENT SERVICES</span>
      </div>
      <div className="login-form-side">
        <Link to="/" className="back-home"><ArrowLeft size={15} /> Back to campus home</Link>
        <div className="login-form-wrap">
          <div className="login-form-heading"><span className="eyebrow">WELCOME BACK</span><h2>Sign in to your<br />student portal.</h2><p>Keep your campus plans all in one place.</p></div>
          <form onSubmit={signIn}>
            <label className="field-label">University email<span className="input-with-icon"><Mail size={17} /><input type="email" placeholder="you@university.edu" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /></span></label>
            <label className="field-label">Password<span className="input-with-icon"><LockKeyhole size={17} /><input type="password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></span></label>
            <div className="login-form-options"><label className="remember-label"><input type="checkbox" /> Remember me</label><a href="mailto:help@campusflow.edu?subject=Password%20reset">Forgot password?</a></div>
            <button type="submit" className="button button-primary login-submit">Sign in <ArrowRight size={16} /></button>
          </form>
          <p className="demo-note">Demo portal: enter any university email and password to continue.</p>
        </div>
        <div className="login-bottom-note">New to CampusFlow? <Link to="/queue">Join a queue without an account</Link></div>
      </div>
    </main>
  )
}
