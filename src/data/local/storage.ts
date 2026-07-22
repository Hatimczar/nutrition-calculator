// Versioned localStorage wrapper. Every value is stored inside an envelope
// carrying its schema version, so a future shape change can detect and
// migrate (or safely discard) old data instead of crashing on read.
type Envelope<T> = {
  version: number
  data: T
}

const KEY_PREFIX = 'nutrition-tracker'

function fullKey(key: string): string {
  return `${KEY_PREFIX}:${key}`
}

export function readStorage<T>(key: string, version: number, fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback

  try {
    const raw = localStorage.getItem(fullKey(key))
    if (!raw) return fallback

    const parsed = JSON.parse(raw) as Envelope<T>

    if (!parsed || typeof parsed !== 'object' || parsed.version !== version) {
      return fallback
    }

    return parsed.data
  } catch {
    return fallback
  }
}

export function writeStorage<T>(key: string, version: number, data: T): void {
  if (typeof localStorage === 'undefined') return

  const envelope: Envelope<T> = { version, data }

  try {
    localStorage.setItem(fullKey(key), JSON.stringify(envelope))
  } catch {
    // Storage may be full or unavailable (private browsing); fail silently
    // rather than crash the app — the in-memory state still works this session.
  }
}

export function removeStorage(key: string): void {
  if (typeof localStorage === 'undefined') return
  localStorage.removeItem(fullKey(key))
}
