/**
 * Centralized Site URL & Environment Resolver
 *
 * Automatically resolves the active site URL across local development, staging, and production:
 * - Local development: resolves to http://localhost:<port> or the active client origin.
 * - Production: resolves to the configured canonical base domain or NEXT_PUBLIC_APP_URL.
 * - Supports global token replacement: {{site_url}}, {{base_url}}, {{canonical_base}}.
 */

export function getSiteBaseUrl(canonicalBase?: string | null): string {
  // Strip out literal variable tokens if someone saved {{site_url}} or {{base_url}} in DB settings
  const cleanCanonical =
    canonicalBase &&
    !canonicalBase.includes('{{site_url}}') &&
    !canonicalBase.includes('{{base_url}}') &&
    !canonicalBase.includes('{site_url}')
      ? canonicalBase.trim().replace(/\/+$/, '')
      : null

  // 1. Client-side browser execution: detect localhost or preview origins
  if (typeof window !== 'undefined' && window.location) {
    const hostname = window.location.hostname
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0' ||
      hostname.endsWith('.local')
    ) {
      return window.location.origin.replace(/\/+$/, '')
    }
  }

  // 2. Configured canonical base from DB settings (when valid and not a token)
  if (cleanCanonical) {
    return cleanCanonical
  }

  // 3. Explicit environment variables (e.g. Vercel, Docker, staging)
  const envUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    process.env.APP_URL
  if (envUrl) {
    return envUrl.replace(/\/+$/, '')
  }

  // 4. Local development server fallback (check PORT env if set)
  if (process.env.NODE_ENV === 'development') {
    const port = process.env.PORT || '3000'
    return `http://localhost:${port}`
  }

  // 5. Client-side browser origin fallback
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '')
  }

  // 6. Production standard default
  return 'https://contagion.co.in'
}

/**
 * Dynamically resolves the site base URL from an incoming Next.js Request (or headers).
 * In local dev (or preview), this guarantees the port matches the exact incoming request (e.g. localhost:3021).
 */
export function getBaseUrlFromRequest(
  request?: Request | null,
  canonicalBase?: string | null
): string {
  const cleanCanonical =
    canonicalBase &&
    !canonicalBase.includes('{{site_url}}') &&
    !canonicalBase.includes('{{base_url}}') &&
    !canonicalBase.includes('{site_url}')
      ? canonicalBase.trim().replace(/\/+$/, '')
      : null

  if (request) {
    let host =
      request.headers.get('x-forwarded-host') ||
      request.headers.get('host') ||
      (request.url ? new URL(request.url).host : null)

    if (host) {
      if (host.startsWith('0.0.0.0')) {
        host = host.replace(/^0\.0\.0\.0/, 'localhost')
      }
      const isLocal =
        host.startsWith('localhost') ||
        host.startsWith('127.0.0.1') ||
        host.endsWith('.local')

      // In local dev or whenever accessed via localhost/ip, use the incoming host/port
      if (isLocal || process.env.NODE_ENV === 'development') {
        const proto = request.headers.get('x-forwarded-proto') || 'http'
        return `${proto}://${host}`.replace(/\/+$/, '')
      }

      // If in production and no canonicalBase is set, use the incoming host
      if (!cleanCanonical) {
        const proto = request.headers.get('x-forwarded-proto') || 'https'
        return `${proto}://${host}`.replace(/\/+$/, '')
      }
    }
  }

  // If in production and canonicalBase is configured, use it for canonical indexing
  if (cleanCanonical && process.env.NODE_ENV === 'production') {
    return cleanCanonical
  }

  return getSiteBaseUrl(cleanCanonical)
}

/**
 * Replaces {{site_url}}, {{base_url}}, or {{canonical_base}} tokens with the active site base URL.
 */
export function replaceSiteUrlTokens(content: string, customBaseUrl?: string): string {
  if (!content) return ''
  const baseUrl = customBaseUrl || getSiteBaseUrl()
  return content
    .replace(/\{\{\s*site_url\s*\}\}/gi, baseUrl)
    .replace(/\{\{\s*base_url\s*\}\}/gi, baseUrl)
    .replace(/\{\{\s*canonical_base\s*\}\}/gi, baseUrl)
    .replace(/\{\s*site_url\s*\}/gi, baseUrl)
}
