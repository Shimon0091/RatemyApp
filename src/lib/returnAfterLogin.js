// Where to send a user after a sign-in that leaves the site (Google, Apple).
// The provider always returns to the home page; this remembers the page the user came from,
// so a visitor who started a review is taken back to it (the form itself is kept by WriteReviewPage).

const RETURN_KEY = 'diragon:returnAfterLogin'
const RETURN_TTL_MS = 10 * 60 * 1000

function isSafePath(path) {
  return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') && !path.startsWith('/\\')
}

export function rememberReturnPath(path) {
  if (!isSafePath(path) || path === '/') return
  try {
    sessionStorage.setItem(RETURN_KEY, JSON.stringify({ path, at: Date.now() }))
  } catch {
    // Storage blocked: the user simply lands on the home page.
  }
}

// Reads and clears the remembered path. Returns null when there is none, it is stale, or it is unsafe.
export function takeReturnPath() {
  try {
    const raw = sessionStorage.getItem(RETURN_KEY)
    sessionStorage.removeItem(RETURN_KEY)
    if (!raw) return null
    const { path, at } = JSON.parse(raw)
    const isFresh = typeof at === 'number' && Date.now() - at < RETURN_TTL_MS
    return isFresh && isSafePath(path) ? path : null
  } catch {
    return null
  }
}
