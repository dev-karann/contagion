import path from 'path'

const PRIVATE_IPV4_REGEX =
  /^(127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(1[6-9]|2\d|3[0-1])\.)/

/**
 * Resolves a user-supplied path strictly within `<cwd>/public` (or specific subdirectories).
 * Returns null if decoding fails, null bytes exist, or traversal escapes the allowed root.
 */
export function resolveSafePublicPath(
  rawPath: string,
  allowedSubdirs?: string[]
): string | null {
  if (!rawPath || rawPath.includes('\0')) return null

  let decoded: string
  try {
    decoded = decodeURIComponent(rawPath)
  } catch {
    return null
  }

  if (decoded.includes('\0')) return null

  const cleanRel = decoded.replace(/^(\/|\\)+/, '')
  if (!cleanRel) return null

  const publicRoot = path.resolve(process.cwd(), 'public')
  const resolved = path.resolve(publicRoot, cleanRel)

  if (!resolved.startsWith(publicRoot + path.sep)) {
    return null
  }

  if (allowedSubdirs && allowedSubdirs.length > 0) {
    const inAllowedSubdir = allowedSubdirs.some((sub) => {
      const subRoot = path.resolve(publicRoot, sub)
      return resolved.startsWith(subRoot + path.sep)
    })
    if (!inAllowedSubdir) return null
  }

  return resolved
}

/**
 * Checks whether a hostname targets localhost, private networks, or cloud metadata endpoints.
 */
export function isPrivateOrLocalHost(rawHostname: string): boolean {
  const host = rawHostname.trim().toLowerCase().replace(/^\[|\]$/g, '')
  if (!host) return true

  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host === '::' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal'
  ) {
    return true
  }

  if (PRIVATE_IPV4_REGEX.test(host)) {
    return true
  }

  // IPv6 unique local (fc00::/7) and link-local (fe80::/10) and IPv4-mapped loopback/private
  if (
    host.startsWith('fe80:') ||
    host.startsWith('fc') ||
    host.startsWith('fd') ||
    host.startsWith('::ffff:127.') ||
    host.startsWith('::ffff:10.') ||
    host.startsWith('::ffff:192.168.') ||
    host.startsWith('::ffff:169.254.')
  ) {
    return true
  }

  return false
}

/**
 * Validates an external HTTP/HTTPS URL against SSRF targets and an optional host allowlist.
 */
export function isAllowedExternalUrl(
  rawUrl: string,
  allowedHosts?: string[]
): boolean {
  try {
    const parsed = new URL(rawUrl.trim())
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false
    }
    if (parsed.username || parsed.password) {
      return false
    }
    const hostname = parsed.hostname.toLowerCase()
    if (isPrivateOrLocalHost(hostname)) {
      return false
    }

    if (allowedHosts && allowedHosts.length > 0) {
      const normalizedAllowed = allowedHosts
        .map((h) => h.trim().toLowerCase())
        .filter(Boolean)
      const matched = normalizedAllowed.some(
        (allowed) => hostname === allowed || hostname.endsWith(`.${allowed}`)
      )
      if (!matched) return false
    }

    return true
  } catch {
    return false
  }
}

/**
 * Extracts hostname from a URL or bare domain string.
 */
export function extractHostname(value?: string | null): string | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed) return null
  try {
    const url = trimmed.includes('://') ? new URL(trimmed) : new URL(`https://${trimmed}`)
    return url.hostname.toLowerCase()
  } catch {
    return null
  }
}
