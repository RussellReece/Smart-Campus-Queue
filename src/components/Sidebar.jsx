import {
  ArrowUpRight,
  CalendarDays,
  ClipboardList,
  Clock3,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
} from 'lucide-react'
import { Link, NavLink } from 'react-router'

export const NAV_ICONS = {
  dashboard: LayoutDashboard,
  calendar: CalendarDays,
  clipboard: ClipboardList,
  file: FileText,
  users: Users,
  settings: Settings,
  clock: Clock3,
  graduation: GraduationCap,
}

export default function Sidebar({ title, menus, onLogoutRequest }) {
  return (
    <aside className="portal-sidebar" aria-label={`Sidebar ${title}`}>
      <Link className="brand sidebar-brand" to="/" aria-label="Smart Campus Beranda" title="Smart Campus Beranda">
        <span className="brand-mark"><GraduationCap size={19} /></span>
        <span className="sidebar-text">Smart<span className="brand-light">Campus</span></span>
      </Link>
      <div className="sidebar-label sidebar-text">{title}</div>
      <nav className="sidebar-nav" aria-label={`Navigasi ${title}`}>
        {menus.map((menu) => {
          const Icon = NAV_ICONS[menu.icon] || LayoutDashboard
          return (
            <NavLink
              key={menu.path}
              to={menu.path}
              end={menu.path.endsWith('/dashboard')}
              aria-label={menu.label}
              title={menu.label}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
              <span className="sidebar-text">{menu.label}</span>
            </NavLink>
          )
        })}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-help sidebar-text">
          <div className="help-dot" aria-hidden="true" />
          <div>
            <strong>Butuh bantuan?</strong>
            <span>Tim kampus siap membantu.</span>
          </div>
          <a href="mailto:help@smartcampus.edu" aria-label="Hubungi dukungan">↗</a>
        </div>
        <Link
          className="sidebar-home-link"
          to="/"
          aria-label="Kembali ke beranda"
          title="Kembali ke beranda"
        >
          <ArrowUpRight size={18} aria-hidden="true" />
          <span className="sidebar-text">Kembali ke beranda</span>
        </Link>
        <button
          type="button"
          className="sidebar-logout-btn"
          onClick={onLogoutRequest}
          aria-label="Keluar dari akun"
          title="Keluar dari akun"
        >
          <LogOut size={18} aria-hidden="true" />
          <span className="sidebar-text">Keluar</span>
        </button>
      </div>
    </aside>
  )
}
