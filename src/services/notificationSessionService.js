import { nowIso, startOfTodayIso } from '../utils/clock.js'
import { getAdapter } from './adapters/index.js'
import { readDemoObject, writeDemoObject } from './demoStorage.js'

const LAST_LOGIN_KEY_PREFIX = 'smartcampus-last-login-'
const SEEN_TOASTS_KEY_PREFIX = 'smartcampus-seen-toasts-'

function readSessionJson(key, fallback) {
  try {
    if (typeof sessionStorage === 'undefined') return fallback
    const raw = sessionStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeSessionJson(key, value) {
  try {
    if (typeof sessionStorage === 'undefined') return
    sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Abaikan kegagalan storage di mode terbatas
  }
}

export function markNotificationRead(id) {
  const adapter = getAdapter()
  if (typeof adapter.markNotificationRead === 'function') {
    const res = adapter.markNotificationRead(id)
    return res.ok ? res.data : []
  }
  const res = adapter.markAllRead()
  return res.ok ? res.data : []
}

export function recordPortalLogin(role) {
  const key = `${LAST_LOGIN_KEY_PREFIX}${role}`
  const existing = readDemoObject(key, null)
  const timestamp = nowIso()
  writeDemoObject(key, {
    previous_login_at: existing?.current_login_at || existing?.previous_login_at || startOfTodayIso(),
    current_login_at: timestamp,
  })
}

export function getPreviousLoginAt(role) {
  const key = `${LAST_LOGIN_KEY_PREFIX}${role}`
  const existing = readDemoObject(key, null)
  return existing?.previous_login_at || existing?.current_login_at || startOfTodayIso()
}

export function getToastSessionState(role) {
  const key = `${SEEN_TOASTS_KEY_PREFIX}${role}`
  const data = readSessionJson(key, null)
  if (!data || !Array.isArray(data.seen_ids)) {
    return { initialized: false, seen_ids: [] }
  }
  return { initialized: Boolean(data.initialized), seen_ids: data.seen_ids }
}

export function initToastSessionBaseline(role, notificationIds) {
  const key = `${SEEN_TOASTS_KEY_PREFIX}${role}`
  const current = getToastSessionState(role)
  if (current.initialized) return current.seen_ids
  const uniqueIds = Array.from(new Set(notificationIds || []))
  writeSessionJson(key, { initialized: true, seen_ids: uniqueIds })
  return uniqueIds
}

export function markToastNotificationSeen(role, id) {
  const key = `${SEEN_TOASTS_KEY_PREFIX}${role}`
  const current = getToastSessionState(role)
  const next = Array.from(new Set([...current.seen_ids, id])).slice(-100)
  writeSessionJson(key, { initialized: true, seen_ids: next })
  return next
}
