import { getAdapter } from './adapters/index.js'

export function getSettings() {
  const res = getAdapter().getSettings()
  return res.ok ? res.data : {}
}

export function saveSettings(payload) {
  return getAdapter().saveSettings(payload)
}
