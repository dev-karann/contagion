/**
 * Utility functions for URL normalization and redirect sanitization.
 * Automatically trims local dev origins (e.g. http://localhost:3021) and site domains
 * (e.g. https://www.studioincubator.com) to relative paths (/blog/...), while preserving
 * true third-party external destinations (e.g. https://medium.com/@...).
 */

const KNOWN_INTERNAL_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '[::1]',
  'studioincubator.com',
  'www.studioincubator.com',
])

/**
 * Checks whether a hostname belongs to local development or the Studio Incubator domain.
 */
export function isInternalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().trim()
  if (KNOWN_INTERNAL_HOSTS.has(host)) return true
  if (host.endsWith('.studioincubator.com')) return true
  if (host.endsWith('.vercel.app') && host.includes('studio-incubator')) return true

  // Check client-side window location
  if (typeof window !== 'undefined' && window.location?.hostname) {
    if (window.location.hostname.toLowerCase() === host) return true
  }

  // Check environment variables
  if (typeof process !== 'undefined' && process.env) {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL
    if (appUrl) {
      try {
        const parsed = new URL(appUrl.startsWith('http') ? appUrl : `https://${appUrl}`)
        if (parsed.hostname.toLowerCase() === host) return true
      } catch {}
    }
  }

  return false
}

/**
 * Normalizes any redirect URL input (Source or Destination).
 *
 * Examples:
 * - "http://localhost:3021/blog/fsdfsdfsdf" -> "/blog/fsdfsdfsdf"
 * - "http://localhost:3000/fees?ref=nav" -> "/fees?ref=nav"
 * - "https://www.studioincubator.com/admissions" -> "/admissions"
 * - "localhost:3021/blog/fsdfsdfsdf" -> "/blog/fsdfsdfsdf"
 * - "blog/fsdfsdfsdf" -> "/blog/fsdfsdfsdf"
 * - "https://medium.com/@studioincubator" -> "https://medium.com/@studioincubator" (preserved)
 */
export function normalizeRedirectUrl(input: string): string {
  const trimmed = (input || '').trim()
  if (!trimmed) return ''

  // If user entered protocol-relative "//localhost:3021/..." or full URL
  let candidate = trimmed
  if (candidate.startsWith('//')) {
    candidate = `https:${candidate}`
  } else if (!candidate.startsWith('http://') && !candidate.startsWith('https://')) {
    // Check if user entered "localhost:3021/..." or "studioincubator.com/..." without protocol
    const firstSlash = candidate.indexOf('/')
    const potentialHost = firstSlash > -1 ? candidate.slice(0, firstSlash) : candidate
    if (
      potentialHost.includes('localhost') ||
      potentialHost.includes('127.0.0.1') ||
      potentialHost.includes('studioincubator.com')
    ) {
      candidate = `http://${candidate}`
    }
  }

  // Attempt URL parsing
  if (candidate.startsWith('http://') || candidate.startsWith('https://')) {
    try {
      const url = new URL(candidate)
      if (isInternalHostname(url.hostname)) {
        // Strip host and return clean pathname + search + hash
        const pathname = url.pathname || '/'
        const search = url.search || ''
        const hash = url.hash || ''
        const full = `${pathname}${search}${hash}`
        return full.startsWith('/') ? full : `/${full}`
      }
      // True external destination
      return trimmed
    } catch {
      // Invalid URL syntax, fall through to relative handler
    }
  }

  // Relative path: ensure leading slash
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`
}

/**
 * Checks whether a given target is an external URL
 */
export function isExternalUrl(url: string): boolean {
  if (!url) return false
  const trimmed = url.trim()
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) return false
  try {
    const parsed = new URL(trimmed)
    return !isInternalHostname(parsed.hostname)
  } catch {
    return false
  }
}
