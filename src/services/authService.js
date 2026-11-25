const AUTH_KEY = 'smartcampus-auth-user'

export function getDemoUser() {
  try {
    const raw = localStorage.getItem(AUTH_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setDemoUser(user) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user))
  return user
}

export function clearDemoUser() {
  localStorage.removeItem(AUTH_KEY)
}
