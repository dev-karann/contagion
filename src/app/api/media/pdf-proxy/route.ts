import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import { db } from '@/db'
import { campusSettings } from '@/db/schema'
import { eq } from 'drizzle-orm'
import {
  extractHostname,
  isAllowedExternalUrl,
  resolveSafePublicPath,
} from '@/lib/security/urlGuard'

export const dynamic = 'force-dynamic'

const MAX_PDF_BYTES = 50 * 1024 * 1024

async function getAllowedPdfHosts(): Promise<string[]> {
  const hosts = new Set<string>(['studioincubator.com', 'media.studioincubator.com'])
  for (const envVal of [
    process.env.R2_PUBLIC_URL,
    process.env.R2_CUSTOM_DOMAIN,
    process.env.NEXT_PUBLIC_SERVER_URL,
    process.env.NEXT_PUBLIC_APP_URL,
  ]) {
    const h = extractHostname(envVal)
    if (h) hosts.add(h)
  }
  try {
    const [row] = await db
      .select({
        r2CustomDomain: campusSettings.r2CustomDomain,
        publicEdgeUrl: campusSettings.publicEdgeUrl,
      })
      .from(campusSettings)
      .where(eq(campusSettings.id, 1))
      .limit(1)
    if (row) {
      const h1 = extractHostname(row.r2CustomDomain)
      const h2 = extractHostname(row.publicEdgeUrl)
      if (h1) hosts.add(h1)
      if (h2) hosts.add(h2)
    }
  } catch {
    // Fallback to env/default hosts
  }
  return Array.from(hosts)
}

export async function GET(req: NextRequest) {
  try {
    const rawUrl = (req.nextUrl.searchParams.get('url') || '').trim()
    if (!rawUrl) {
      return new NextResponse('Missing url parameter', { status: 400 })
    }

    let fileBuffer: Buffer | null = null

    // 1. Local path inside public/downloads or public/uploads only
    if (rawUrl.startsWith('/')) {
      const safeLocalPath = resolveSafePublicPath(rawUrl, ['downloads', 'uploads'])
      if (safeLocalPath) {
        try {
          fileBuffer = await fs.readFile(safeLocalPath)
        } catch {}
      }

      if (!fileBuffer) {
        const cleanSeg = path.basename(rawUrl.split('?')[0].split('#')[0])
        if (cleanSeg && cleanSeg !== '.' && cleanSeg !== '..') {
          const candidatePaths = [
            resolveSafePublicPath(`/downloads/${cleanSeg}`, ['downloads']),
            resolveSafePublicPath(`/uploads/${cleanSeg}`, ['uploads']),
            resolveSafePublicPath(`/uploads/documents/${cleanSeg}`, ['uploads']),
          ].filter((p): p is string => Boolean(p))
          for (const cp of candidatePaths) {
            if (fileBuffer) break
            try {
              fileBuffer = await fs.readFile(cp)
            } catch {}
          }
        }
      }
    }

    // 2. External or R2 URL (strictly allowlisted + SSRF protected)
    if (!fileBuffer && (rawUrl.startsWith('http://') || rawUrl.startsWith('https://'))) {
      const allowedHosts = await getAllowedPdfHosts()
      if (!isAllowedExternalUrl(rawUrl, allowedHosts)) {
        return new NextResponse('Forbidden PDF origin', { status: 403 })
      }
      try {
        const upstream = await fetch(rawUrl, {
          redirect: 'error',
          signal: AbortSignal.timeout(15000),
        })
        if (upstream.ok) {
          const contentType = (upstream.headers.get('content-type') || '').toLowerCase()
          const buf = Buffer.from(await upstream.arrayBuffer())
          const isPdfBytes = buf.subarray(0, 5).toString('ascii') === '%PDF-'
          if (
            buf.length <= MAX_PDF_BYTES &&
            (contentType.includes('application/pdf') || isPdfBytes)
          ) {
            fileBuffer = buf
          }
        }
      } catch (fetchErr) {
        console.warn('[pdf-proxy] Upstream fetch warning:', fetchErr)
      }
    }

    if (!fileBuffer) {
      return new NextResponse('PDF not found', { status: 404 })
    }

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error retrieving PDF'
    return new NextResponse(msg, { status: 500 })
  }
}
