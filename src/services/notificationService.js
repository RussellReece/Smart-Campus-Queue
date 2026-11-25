import { getAdapter } from './adapters/index.js'

export function getNotifications() {
  const res = getAdapter().getNotifications()
  return res.ok ? res.data : []
}

export function markAllNotificationsRead() {
  const res = getAdapter().markAllRead()
  return res.ok ? res.data : []
}
