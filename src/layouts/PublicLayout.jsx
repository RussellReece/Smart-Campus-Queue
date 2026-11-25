import { Link, Outlet } from 'react-router'
import Navbar from '../components/Navbar.jsx'
import { currentYear } from '../utils/clock.js'

const year = currentYear()

export default function PublicLayout() {
  return (
    <div className="public-layout">
      <a className="skip-link" href="#main-content">
        Lewati ke konten
      </a>
      <Navbar />
      <div id="main-content" tabIndex={-1}>
        <Outlet />
      </div>
      <footer className="site-footer">
        <Link className="brand footer-brand" to="/">
          <span className="brand-mark"><span className="brand-monogram">S</span></span>
          <span>Smart<span className="brand-light">Campus</span></span>
        </Link>
        <span>Layanan kampus, lebih mudah dalam satu tempat.</span>
        <span>© {year} Smart Campus</span>
      </footer>
    </div>
  )
}
