export function nowIso() {
  return new Date().toISOString()
}

export function currentYear() {
  return new Date().getFullYear()
}

export function todayDateString() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function formatReadableToday(locale = 'id-ID') {
  return new Date().toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatTimeShort(isoOrDate) {
  const d = isoOrDate ? new Date(isoOrDate) : new Date()
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

export function daysUntilDate(dateStr) {
  const target = new Date(`${dateStr} 12:00:00`)
  target.setHours(0, 0, 0, 0)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.max(0, Math.round((target - today) / (1000 * 60 * 60 * 24)))
}

export function formatDateParts(dateStr, locale = 'id-ID') {
  const d = new Date(`${dateStr} 12:00:00`)
  return {
    month: d.toLocaleDateString(locale, { month: 'short' }).toUpperCase(),
    day: d.getDate(),
    weekday: d.toLocaleDateString(locale, { weekday: 'short' }).toUpperCase(),
  }
}

export function isAtLeastHoursAhead(dateStr, timeStr, minHours = 2) {
  if (!dateStr || !timeStr) return false
  const target = new Date(`${dateStr}T${timeStr}:00`)
  if (Number.isNaN(target.getTime())) return false
  return target.getTime() - Date.now() >= minHours * 60 * 60 * 1000
}
