import { ArrowUpRight, GraduationCap, Menu } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { PUBLIC_NAV_LINKS } from '../constants/navigation.js'
import Sheet from './ui/Sheet.jsx'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const burgerRef = useRef(null)

  return (
    <header className="site-header">
      <div className="nav-shell">
        <Link className="brand" to="/" aria-label="Smart Campus Beranda">
          <span className="brand-mark">
            <GraduationCap size={20} />
          </span>
          <span>
            Smart<span className="brand-light">Campus</span>
          </span>
        </Link>

        <nav className="main-nav" aria-label="Navigasi utama">
          {PUBLIC_NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => (isActive ? 'active' : undefined)}
            >
              {link.label}
            </NavLink>
          ))}
          <Link className="nav-login" to="/student/login">
            Portal Login <ArrowUpRight size={15} />
          </Link>
        </nav>

        <button
          ref={burgerRef}
          type="button"
          className="mobile-menu-toggle"
          onClick={() => setMenuOpen(true)}
          aria-label="Buka menu navigasi"
          aria-expanded={menuOpen}
          aria-controls="navigation-sheet"
        >
          <Menu size={22} />
        </button>
      </div>

      <Sheet
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        title="Menu Navigasi"
        returnFocusRef={burgerRef}
      >
        {PUBLIC_NAV_LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `sheet-nav-link${isActive ? ' active' : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            {link.label}
          </NavLink>
        ))}
        <Link
          className="nav-login"
          style={{ marginTop: 'var(--space-2)', justifyContent: 'center' }}
          to="/student/login"
          onClick={() => setMenuOpen(false)}
        >
          Portal Login <ArrowUpRight size={15} />
        </Link>
      </Sheet>
    </header>
  )
}
