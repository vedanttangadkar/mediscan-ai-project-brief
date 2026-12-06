const DEFAULT_AUTHENTICATED_PATH = '/dashboard'

// Accept only same-origin relative paths to prevent open redirects.
export function getSafeNextPath(next: string | null | undefined) {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) {
    return DEFAULT_AUTHENTICATED_PATH
  }
  return next
}
