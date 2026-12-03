import { ArrowRight, Bell, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router'

const MIN_DURATION_MS = 10000
const TICK_MS = 250
let toastActionSeq = 0

export default function NotificationToast({
  notification,
  durationMs = MIN_DURATION_MS,
  onDismiss,
  onAction,
}) {
  const safeDuration = Math.max(MIN_DURATION_MS, Number(durationMs) || MIN_DURATION_MS)
  const remainingRef = useRef(safeDuration)
  const pausedRef = useRef(false)
  const onDismissRef = useRef(onDismiss)

  useEffect(() => {
    onDismissRef.current = onDismiss
  }, [onDismiss])

  useEffect(() => {
    if (!notification?.id) return undefined
    remainingRef.current = safeDuration
    pausedRef.current = false

    const timer = setInterval(() => {
      if (pausedRef.current) return
      remainingRef.current -= TICK_MS
      if (remainingRef.current <= 0) {
        clearInterval(timer)
        onDismissRef.current?.(notification.id)
      }
    }, TICK_MS)

    return () => clearInterval(timer)
  }, [notification?.id, safeDuration])

  if (!notification) return null

  const isUrgent = notification.severity === 'urgent'

  return (
    <div
      className={`notif-toast${isUrgent ? ' is-urgent' : ''}`}
      role={isUrgent ? 'alert' : 'status'}
      aria-live={isUrgent ? 'assertive' : 'polite'}
      onMouseEnter={() => {
        pausedRef.current = true
      }}
      onMouseLeave={() => {
        pausedRef.current = false
      }}
      onFocusCapture={() => {
        pausedRef.current = true
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          pausedRef.current = false
        }
      }}
    >
      <div className="notif-toast-body">
        <div className="notif-toast-head">
          <Bell size={15} aria-hidden="true" />
          <strong>{notification.title}</strong>
        </div>
        {notification.message && <p className="notif-toast-msg">{notification.message}</p>}
        {notification.actionLabel && notification.actionTo && (
          <div className="notif-toast-actions">
            <Link
              className="button button-outline button-sm"
              to={notification.actionTo}
              state={{ actionTrigger: ++toastActionSeq }}
              onClick={() => {
                onAction?.(notification)
                onDismiss?.(notification.id)
              }}
            >
              {notification.actionLabel} <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
      <button
        type="button"
        className="notif-toast-close"
        onClick={() => onDismiss?.(notification.id)}
        aria-label="Tutup pemberitahuan"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
