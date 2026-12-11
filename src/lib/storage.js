/** Safely reads and writes JSON in localStorage when the browser allows it. */

export function readStorage(key) {
  try {
    const raw = localStorage.getItem(key)
    if (raw == null) return { found: false, value: null }
    return { found: true, value: JSON.parse(raw) }
  } catch {
    return { found: false, value: null }
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
