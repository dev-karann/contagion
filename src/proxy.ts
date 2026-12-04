/**
 * IMPORTANT ARCHITECTURAL NOTE — DO NOT RENAME BACK TO middleware.ts:
 * Starting with Next.js 16, the `middleware.ts` file convention was officially deprecated
 * and replaced by `proxy.ts` (with `export function proxy(request)`).
 * All request pre-processing, header enrichment, dynamic redirects, and rewrites
 * must reside in this file. DO NOT rename this file back to middleware.ts.
 */
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

interface ActiveRedirectRule {
  id: number
  sourceUrl: string
  destinationUrl: string
  matchType: string
  ignoreCase: boolean
  statusCode: number
}

// In-memory cache for ultra-fast redirect checks (0ms latency for normal page requests)
let cachedRedirects: ActiveRedirectRule[] = []
let lastFetchedAt = 0
const CACHE_TTL_MS = 15000 // Refresh active rules every 15s

async function getActiveRedirects(requestOrigin: string): Promise<ActiveRedirectRule[]> {
  const now = Date.now()
  if (cachedRedirects.length > 0 && now - lastFetchedAt < CACHE_TTL_MS) {
    return cachedRedirects
  }

  // Build candidate origins: try internal loopback first to bypass Cloudflare loops, NAT hairpinning & SSL issues
  const port = process.env.PORT || '3021'
  const candidateOrigins: string[] = [
    `http://127.0.0.1:${port}`,
    `http://localhost:${port}`,
    'http://127.0.0.1:3000',
    'http://localhost:3000',
  ]

  if (requestOrigin && !candidateOrigins.includes(requestOrigin)) {
    candidateOrigins.push(requestOrigin)
  }

  for (const origin of candidateOrigins) {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 2000)

      const res = await fetch(`${origin}/api/seo/redirects`, {
        headers: { 'x-proxy-internal': '1' },
        signal: controller.signal,
      })
      clearTimeout(timeoutId)

      if (res.ok) {
        const data = await res.json()
        if (Array.isArray(data.redirects)) {
          cachedRedirects = data.redirects
          lastFetchedAt = now
          return cachedRedirects
        }
      }
    } catch {
      // Continue to next origin candidate
    }
  }

  return cachedRedirects
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Shield direct static /downloads/ requests: redirect to programme page so users use secure /d/[token] links
  if (pathname.startsWith('/downloads/')) {
    return NextResponse.redirect(new URL('/ai-programme', request.url), 307)
  }

  // 1. Check Dynamic SEO Redirect Rules
  // Skip check for internal system endpoints, robots, and sitemaps
  if (
    !pathname.startsWith('/api/') &&
    !pathname.startsWith('/_next/') &&
    !pathname.startsWith('/admin') &&
    pathname !== '/robots.txt' &&
    !pathname.endsWith('.xml')
  ) {
    const redirects = await getActiveRedirects(request.nextUrl.origin)

    for (const rule of redirects) {
      const src = rule.sourceUrl.trim()
      const dest = rule.destinationUrl.trim()
      if (!src || !dest) continue

      let isMatch = false

      if (rule.matchType === 'prefix') {
        const prefix = src.replace(/\/\*$/, '').replace(/\/$/, '')
        const testPath = rule.ignoreCase ? pathname.toLowerCase() : pathname
        const testPrefix = rule.ignoreCase ? prefix.toLowerCase() : prefix

        if (testPath === testPrefix || testPath.startsWith(`${testPrefix}/`)) {
          isMatch = true
        }
      } else if (rule.matchType === 'regex') {
        try {
          const regex = new RegExp(src, rule.ignoreCase ? 'i' : '')
          if (regex.test(pathname)) isMatch = true
        } catch {
          // Skip invalid regex
        }
      } else {
        // Exact match
        const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '')
        const cleanSrc = src === '/' ? '/' : src.replace(/\/+$/, '')

        if (rule.ignoreCase) {
          isMatch = cleanPath.toLowerCase() === cleanSrc.toLowerCase()
        } else {
          isMatch = cleanPath === cleanSrc
        }
      }

      if (isMatch && dest !== pathname) {
        // Return Special HTTP status codes (410 Gone, 451 Legal)
        if (rule.statusCode === 410) {
          return new NextResponse(null, { status: 410, statusText: 'Gone' })
        }
        if (rule.statusCode === 451) {
          return new NextResponse(null, { status: 451, statusText: 'Unavailable For Legal Reasons' })
        }

        // Target URL calculation
        const targetUrl =
          dest.startsWith('http://') || dest.startsWith('https://')
            ? dest
            : new URL(dest, request.url)

        return NextResponse.redirect(targetUrl, rule.statusCode || 301)
      }
    }
  }

  // 2. Pass request with header enrichment for Server Components
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-current-path', pathname)

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - api routes
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, robots.txt, sitemaps (*.xml)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|robots\\.txt|.*\\.xml).*)',
  ],
}
