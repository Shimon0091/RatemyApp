export class TimeoutError extends Error {
  constructor(ms) {
    super(`Timed out after ${ms} ms`)
    this.name = 'TimeoutError'
  }
}

// Resolves or rejects like `promise`, or rejects with TimeoutError after `ms`.
// It does not cancel `promise`: callers must use only the returned value, so a
// late answer can never overwrite the state set after the timeout.
export function withTimeout(promise, ms) {
  let timer
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new TimeoutError(ms)), ms)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}
