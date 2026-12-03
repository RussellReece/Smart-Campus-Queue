import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Bell, Check, CheckCheck, LayoutDashboard, LogOut, Menu, MoreHorizontal } from 'lucide-react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { ROLE_NAVIGATION } from '../constants/navigation.js'
import usePolling from '../hooks/usePolling.js'
import { clearDemoUser, getDemoUser } from '../services/authService.js'
import {
  getNotifications,
  markAllNotificationsRead,
} from '../services/notificationService.js'
import {
  getToastSessionState,
  initToastSessionBaseline,
  markNotificationRead,
  markToastNotificationSeen,
} from '../services/notificationSessionService.js'
import { formatTimeShort } from '../utils/clock.js'
import Sidebar, { NAV_ICONS } from './Sidebar.jsx'
import ConfirmationDialog from './ui/ConfirmationDialog.jsx'
import NotificationToast from './ui/NotificationToast.jsx'
import Sheet from './ui/Sheet.jsx'

let bellActionSeq = 0

function resolveNotificationAction(notification, role) {
  const text = `${notification.title || ''} ${notification.message || ''}`
  const lower = text.toLowerCase()
  const letterRefMatch = text.match(/SRT-[A-Z0-9-]+/i)
  const letterRef = letterRefMatch ? letterRefMatch[0] : ''

  if (role === 'student') {
    if (lower.includes('ready_for_pickup') || lower.includes('siap diambil')) {
      return {
        severity: 'warning',
        actionLabel: 'Ambil antrean Tata Usaha',
        actionTo: letterRef
          ? `/queue?service=tu&ref=${encodeURIComponent(letterRef)}`
          : '/queue?service=tu',
      }
    }
    if (lower.includes('revision') || lower.includes('revisi')) {
      return {
        severity: 'urgent',
        actionLabel: 'Kirim ulang',
        actionTo: letterRef
          ? `/student/letters?aksi=kirim-ulang&surat=${encodeURIComponent(letterRef)}`
          : '/student/letters?aksi=kirim-ulang',
      }
    }
    if (lower.includes('dibatalkan dosen') || lower.includes('cancelled_by_lecturer')) {
      return {
        severity: 'urgent',
        actionLabel: 'Booking ulang',
        actionTo: '/student/booking',
      }
    }
    if (lower.includes('surat')) {
      return { severity: 'info', actionLabel: 'Lihat surat', actionTo: '/student/letters' }
    }
    return { severity: 'info', actionLabel: 'Lihat appointment', actionTo: '/student/appointments' }
  }

  if (role === 'lecturer') {
    return {
      severity: lower.includes('dibatalkan') ? 'warning' : 'info',
      actionLabel: 'Lihat appointment',
      actionTo: '/lecturer/appointments',
    }
  }

  if (lower.includes('surat')) {
    return { severity: 'info', actionLabel: 'Lihat surat', actionTo: '/admin/letters' }
  }
  if (lower.includes('appointment') || lower.includes('booking')) {
    return { severity: 'info', actionLabel: 'Lihat appointment', actionTo: '/admin/appointments' }
  }
  return { severity: 'info', actionLabel: 'Lihat antrean', actionTo: '/admin/queues' }
}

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
  const [notifications, setNotifications] = useState(() => {
    const initial = getNotifications()
    initToastSessionBaseline(role, initial.map((n) => n.id))
    return initial
  })
  const [activeToast, setActiveToast] = useState(null)
  const [sessionMismatchUser, setSessionMismatchUser] = useState(() => {
    const current = getDemoUser()
    return current && current.role !== role ? current : null
  })

  const sheetTriggerRef = useRef(null)
  const loginPath = `/${role.toLowerCase()}/login`

  const syncNotifications = useCallback(() => {
    const currentUser = getDemoUser()
    setSessionMismatchUser(currentUser && currentUser.role !== role ? currentUser : null)

    const latest = getNotifications()
    setNotifications(latest)

    const sessionState = getToastSessionState(role)
    if (!sessionState.initialized) {
      initToastSessionBaseline(role, latest.map((n) => n.id))
      return
    }

    const seenSet = new Set(sessionState.seen_ids)
    const unseenUnread = latest.filter((n) => !n.read_at && !n.read && !seenSet.has(n.id))
    if (unseenUnread.length > 0) {
      const newest = unseenUnread[0]
      unseenUnread.forEach((n) => markToastNotificationSeen(role, n.id))
      const actionMeta = resolveNotificationAction(newest, role)
      setActiveToast({
        id: newest.id,
        title: newest.title,
        message: newest.message,
        ...actionMeta,
      })
    }
  }, [role])

  usePolling(syncNotifications, 10000, true, { syncStorageWhenHidden: true })

  useEffect(() => {
    window.addEventListener('smartcampus-notifications-updated', syncNotifications)
    return () => window.removeEventListener('smartcampus-notifications-updated', syncNotifications)
  }, [syncNotifications])

  useEffect(() => {
    if (!notifOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setNotifOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [notifOpen])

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
                  ? `Notifikasi, ${unreadCount} belum dibaca`
                  : 'Notifikasi, tidak ada yang belum dibaca'
              }
              aria-expanded={notifOpen}
              onClick={() => setNotifOpen((prev) => !prev)}
            >
              <Bell size={18} aria-hidden="true" />
              {unreadCount > 0 && (
                <>
                  <span className="notif-badge-count tabular-nums" aria-hidden="true">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                  <span className="sr-only">{unreadCount} notifikasi belum dibaca</span>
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
                  <strong>
                    Notifikasi{' '}
                    <span className="tabular-nums">({unreadCount} belum dibaca)</span>
                  </strong>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      className="text-link notif-mark-btn"
                      onClick={() => {
                        markAllNotificationsRead()
                        setNotifications(getNotifications())
                      }}
                    >
                      <CheckCheck size={14} aria-hidden="true" /> Tandai semua dibaca
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p className="notif-empty">Belum ada notifikasi.</p>
                ) : (
                  <div className="notif-list">
                    {notifications.map((n) => {
                      const isUnread = !n.read_at && !n.read
                      const actionMeta = resolveNotificationAction(n, role)
                      return (
                        <div
                          key={n.id}
                          className={`notif-item${isUnread ? ' is-unread' : ''}`}
                        >
                          <div className="notif-item-head">
                            <strong>{n.title}</strong>
                            <span className="tabular-nums">{formatTimeShort(n.created_at)}</span>
                          </div>
                          <p>{n.message}</p>
                          <div className="notif-item-footer">
                            <Link
                              to={actionMeta.actionTo}
                              state={{ actionTrigger: ++bellActionSeq }}
                              className="text-link notif-item-link"
                              onClick={() => {
                                if (isUnread) {
                                  markNotificationRead(n.id)
                                  setNotifications(getNotifications())
                                }
                                setNotifOpen(false)
                              }}
                            >
                              {actionMeta.actionLabel}
                            </Link>
                            {isUnread && (
                              <button
                                type="button"
                                className="text-link notif-read-single-btn"
                                onClick={() => {
                                  markNotificationRead(n.id)
                                  setNotifications(getNotifications())
                                }}
                              >
                                <Check size={13} aria-hidden="true" /> Tandai dibaca
                              </button>
                            )}
                          </div>
                          {n.delivery_status && (
                            <span className="notif-delivery">
                              Status pengiriman: {n.delivery_status}
                            </span>
                          )}
                        </div>
                      )
                    })}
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
          {sessionMismatchUser && (
            <div className="attention-banner is-urgent" role="alert" aria-live="assertive" style={{ marginBottom: 'var(--space-4)' }}>
              <div className="attention-banner-body">
                <div className="attention-banner-head">
                  <span className="attention-banner-badge">Sesi berubah</span>
                  <strong className="attention-banner-title">
                    Sesi demo di tab lain berubah menjadi {sessionMismatchUser.role}
                  </strong>
                </div>
                <p className="attention-banner-desc">
                  Mode demo berbagi satu kunci sesi di browser ini. Anda sedang melihat halaman{' '}
                  {roleConfig.roleLabel}, sementara sesi aktif kini milik {sessionMismatchUser.name} (
                  {sessionMismatchUser.role}).
                </p>
              </div>
              <Link className="button button-sm button-primary attention-banner-cta" to={loginPath}>
                Masuk ulang sebagai {roleConfig.roleLabel}
              </Link>
            </div>
          )}
          <Outlet />
        </main>
      </div>

      {/* Toast notifikasi non-blokir (polling 10s + cross-tab storage sync) */}
      <div className="notif-toast-region">
        <NotificationToast
          notification={activeToast}
          durationMs={10000}
          onDismiss={() => setActiveToast(null)}
          onAction={(item) => {
            markNotificationRead(item.id)
            setNotifications(getNotifications())
          }}
        />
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
        message="Anda akan keluar dari akun demo saat ini dan diarahkan kembali ke halaman masuk."
        confirmLabel="Ya, Keluar"
        cancelLabel="Batal"
        danger
      />
    </div>
  )
}
