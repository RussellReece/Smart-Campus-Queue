import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Bell, CheckCheck, LayoutDashboard, LogOut, Menu, MoreHorizontal } from 'lucide-react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { ROLE_NAVIGATION } from '../constants/navigation.js'
import { clearDemoUser } from '../services/authService.js'
import {
  getNotifications,
  markAllNotificationsRead,
} from '../services/notificationService.js'
import { formatTimeShort } from '../utils/clock.js'
import Sidebar, { NAV_ICONS } from './Sidebar.jsx'
import ConfirmationDialog from './ui/ConfirmationDialog.jsx'
import Sheet from './ui/Sheet.jsx'

export default function DashboardLayout({ title, menus, userName, role }) {
  const navigate = useNavigate()
  const roleConfig = ROLE_NAVIGATION[role] || ROLE_NAVIGATION.student
  const effectiveTitle = title || roleConfig.title
  const effectiveMenus = menus || roleConfig.menus
  const bottomNavMenus = effectiveMenus.filter((m) => m.inBottomNav !== false).slice(0, 4)
  const isAdminPattern = roleConfig.sheetTrigger === 'bottom-more'

  const [sheetOpen, setSheetOpen] = useState(false)
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState(() => getNotifications())

  const sheetTriggerRef = useRef(null)
  const loginPath = `/${role.toLowerCase()}/login`

  useEffect(() => {
    const sync = () => setNotifications(getNotifications())
    window.addEventListener('smartcampus-notifications-updated', sync)
    return () => window.removeEventListener('smartcampus-notifications-updated', sync)
  }, [])

  const unreadCount = notifications.filter((n) => !n.read_at && !n.read).length

  const handleConfirmLogout = () => {
    setLogoutConfirmOpen(false)
    setSheetOpen(false)
    clearDemoUser()
    navigate(loginPath, { replace: true })
  }

  return (
    <div className="portal-shell">
      <a className="skip-link" href="#portal-main-content">
        Lewati ke konten
      </a>

      <Sidebar
        title={effectiveTitle}
        menus={effectiveMenus}
        onLogoutRequest={() => setLogoutConfirmOpen(true)}
      />

      <div className="portal-main">
        <header className="portal-topbar">
          <div className="topbar-left">
            {!isAdminPattern && (
              <button
                ref={sheetTriggerRef}
                type="button"
                className="mobile-menu-toggle portal-burger"
                onClick={() => setSheetOpen(true)}
                aria-label="Buka menu akun"
                aria-expanded={sheetOpen}
                aria-controls="navigation-sheet"
              >
                <Menu size={20} />
              </button>
            )}
            <div className="breadcrumb">
              {effectiveTitle} <span>/</span> <strong>Workspace</strong>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="icon-button notification-button"
              aria-label={
                unreadCount > 0
                  ? `Notifikasi, ada ${unreadCount} yang belum dibaca`
                  : 'Notifikasi, tidak ada yang belum dibaca'
              }
              aria-expanded={notifOpen}
              onClick={() => setNotifOpen((prev) => !prev)}
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <>
                  <i aria-hidden="true" />
                  <span className="sr-only">Ada {unreadCount} notifikasi belum dibaca</span>
                </>
              )}
            </button>

            {notifOpen && (
              <div
                role="region"
                aria-label="Daftar notifikasi"
                className="notif-popover"
              >
                <div className="notif-popover-header">
                  <strong>Notifikasi ({unreadCount})</strong>
                  <button
                    type="button"
                    className="text-link notif-mark-btn"
                    onClick={() => {
                      markAllNotificationsRead()
                      setNotifications(getNotifications())
                    }}
                  >
                    <CheckCheck size={14} /> Tandai dibaca
                  </button>
                </div>
                {notifications.length === 0 ? (
                  <p className="notif-empty">Belum ada notifikasi.</p>
                ) : (
                  <div className="notif-list">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`notif-item${n.read_at || n.read ? '' : ' is-unread'}`}
                      >
                        <div className="notif-item-head">
                          <strong>{n.title}</strong>
                          <span className="tabular-nums">{formatTimeShort(n.created_at)}</span>
                        </div>
                        <p>{n.message}</p>
                        {n.delivery_status && (
                          <span className="notif-delivery">
                            Status pengiriman: {n.delivery_status}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="user-chip" aria-label={`Akun aktif: ${userName} (${roleConfig.roleLabel})`}>
              <span className="user-chip-copy">
                <strong>{userName}</strong>
                <small>{roleConfig.roleLabel}</small>
              </span>
            </div>
          </div>
        </header>

        <main id="portal-main-content" className="portal-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>

      {/* Bottom Navigation untuk Ponsel (< 640px) */}
      <nav className="portal-bottom-nav" aria-label={`Navigasi bawah ${effectiveTitle}`}>
        {bottomNavMenus.map((menu) => {
          const Icon = NAV_ICONS[menu.icon] || LayoutDashboard
          return (
            <NavLink
              key={menu.path}
              to={menu.path}
              end={menu.path.endsWith('/dashboard')}
              className={({ isActive }) => `bottom-nav-item${isActive ? ' active' : ''}`}
            >
              <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
              <span>{menu.shortLabel || menu.label}</span>
            </NavLink>
          )
        })}

        {isAdminPattern && (
          <button
            ref={sheetTriggerRef}
            type="button"
            className={`bottom-nav-item${sheetOpen ? ' active' : ''}`}
            onClick={() => setSheetOpen(true)}
            aria-label="Lainnya, buka semua menu"
            aria-expanded={sheetOpen}
            aria-controls="navigation-sheet"
          >
            <MoreHorizontal size={20} strokeWidth={1.9} aria-hidden="true" />
            <span>Lainnya</span>
          </button>
        )}
      </nav>

      {/* Satu Sheet per peran */}
      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={isAdminPattern ? 'Semua Menu Admin' : 'Akun & Sesi'}
        returnFocusRef={sheetTriggerRef}
      >
        <div className="sheet-account-summary">
          <strong>{userName}</strong>
          <span>{roleConfig.roleLabel} · {effectiveTitle}</span>
        </div>

        {isAdminPattern && (
          <div className="sheet-menu-group">
            {effectiveMenus.map((menu) => {
              const Icon = NAV_ICONS[menu.icon] || LayoutDashboard
              return (
                <NavLink
                  key={menu.path}
                  to={menu.path}
                  end={menu.path.endsWith('/dashboard')}
                  className={({ isActive }) => `sheet-nav-link${isActive ? ' active' : ''}`}
                  onClick={() => setSheetOpen(false)}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{menu.label}</span>
                </NavLink>
              )
            })}
          </div>
        )}

        <div className="sheet-account-actions">
          <Link
            to="/"
            className="sheet-nav-link"
            onClick={() => setSheetOpen(false)}
          >
            <ArrowUpRight size={18} aria-hidden="true" />
            <span>Kembali ke beranda</span>
          </Link>
          <button
            type="button"
            className="sidebar-logout-btn sheet-logout-btn"
            onClick={() => {
              setSheetOpen(false)
              setLogoutConfirmOpen(true)
            }}
          >
            <LogOut size={18} aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </Sheet>

      <ConfirmationDialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Keluar dari Sesi?"
        description={`Anda akan keluar dari akun ${userName} (${roleConfig.roleLabel}).`}
        confirmLabel="Ya, Keluar"
        cancelLabel="Batal"
        variant="danger"
      />
    </div>
  )
}
