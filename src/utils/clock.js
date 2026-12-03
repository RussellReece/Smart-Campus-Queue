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

export function startOfTodayIso() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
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

export function shiftDateString(baseDateIso, offsetDays) {
  const base = baseDateIso ? new Date(`${baseDateIso}T12:00:00`) : new Date()
  if (Number.isNaN(base.getTime())) return todayDateString()
  base.setDate(base.getDate() + offsetDays)
  const y = base.getFullYear()
  const m = String(base.getMonth() + 1).padStart(2, '0')
  const d = String(base.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function minutesBetweenIso(startIso, endIso) {
  if (!startIso || !endIso) return null
  const startMs = Date.parse(startIso)
  const endMs = Date.parse(endIso)
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs < startMs) return null
  return Math.round((endMs - startMs) / 60000)
}

export function minutesSinceIso(isoString) {
  if (!isoString) return null
  const ms = Date.parse(isoString)
  if (Number.isNaN(ms)) return null
  return Math.max(0, Math.round((Date.now() - ms) / 60000))
}

export function daysSinceIso(isoString) {
  const mins = minutesSinceIso(isoString)
  if (mins === null) return null
  return Math.floor(mins / (60 * 24))
}

export function formatDurationMinutes(minutes) {
  if (minutes === null || minutes === undefined || Number.isNaN(Number(minutes))) return '—'
  const total = Math.max(0, Math.round(Number(minutes)))
  if (total < 60) return `${total} mnt`
  const hours = Math.floor(total / 60)
  const remMins = total % 60
  if (hours < 24) return remMins > 0 ? `${hours} jam ${remMins} mnt` : `${hours} jam`
  const days = Math.floor(hours / 24)
  const remHours = hours % 24
  return remHours > 0 ? `${days} hari ${remHours} jam` : `${days} hari`
}

export function formatShortDayLabel(dateIso, locale = 'id-ID') {
  const d = new Date(`${dateIso}T12:00:00`)
  if (Number.isNaN(d.getTime())) return dateIso
  return d.toLocaleDateString(locale, { weekday: 'short', day: 'numeric' })
}

export function formatDayMonthNumeric(dateIso) {
  const parts = String(dateIso || '').split('-')
  if (parts.length !== 3) return dateIso
  return `${parts[2]}/${parts[1]}`
}
