export function readDemoList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export function writeDemoList(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function readDemoObject(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function writeDemoObject(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}
