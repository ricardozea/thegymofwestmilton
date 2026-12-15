const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

/**
 * Prefixes a root-relative internal route or public asset path with Vite's BASE_URL,
 * avoiding double slashes and leaving external/protocol URLs untouched.
 */
export function withBase(path: string): string {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(path)) return path
  const clean = path.startsWith('/') ? path : `/${path}`
  if (!BASE) return clean
  return clean === '/' ? `${BASE}/` : `${BASE}${clean}`
}

/** Returns the current pathname with BASE_URL and trailing slash stripped. */
export function currentRoutePath(): string {
  const raw = window.location.pathname.replace(/\/$/, '')
  return BASE && raw.startsWith(BASE) ? raw.slice(BASE.length) : raw
}
