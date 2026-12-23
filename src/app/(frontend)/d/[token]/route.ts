import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import { db } from '@/db'
import { documentAccessLinks, downloadableDocuments } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import {
  renderSecureDocumentPage,
  renderRestrictedDownloadPage,
  renderExpiredPage,
  renderErrorPage,
} from './_components/documentReaderHtml'
import { dispatchDocumentJourneyEvent } from '@/lib/events/journeyDispatcher'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const NO_CACHE_HTML_HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'private, no-cache, no-store, must-revalidate, max-age=0',
  'Pragma': 'no-cache',
  'Expires': '0',
  'CDN-Cache-Control': 'no-store',
  'Cloudflare-CDN-Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet, noimageindex',
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    await ensureDatabaseSchema()
    const { token } = await params

    if (!token) {
      return new NextResponse(renderErrorPage('Invalid Link', 'No document access token was provided in the URL.'), {
        status: 400,
        headers: NO_CACHE_HTML_HEADERS,
      })
    }

    const [link] = await db
      .select()
      .from(documentAccessLinks)
      .where(eq(documentAccessLinks.token, token.trim()))
      .limit(1)

    if (!link) {
      return new NextResponse(
        renderErrorPage('Link Not Found', 'This download link does not exist or may have been deleted.'),
        { status: 404, headers: NO_CACHE_HTML_HEADERS }
      )
    }

    if (link.isRevoked) {
      return new NextResponse(
        renderErrorPage('Link Revoked', 'This document download link has been revoked by admissions administration.'),
        { status: 403, headers: NO_CACHE_HTML_HEADERS }
      )
    }

    const [doc] = await db
      .select()
      .from(downloadableDocuments)
      .where(eq(downloadableDocuments.id, link.documentId))
      .limit(1)

    // Security & Policy Check: If the document is toggled off in Admin, block download even if a token was previously issued
    if (!doc || !doc.isEnabled) {
      return new NextResponse(
        renderErrorPage(
          'Document Temporarily Unavailable',
          'This document has been temporarily paused or is being updated by admissions administration. Please contact admissions support at hello@studioincubator.com or chat with SIA.'
        ),
        {
          status: 403,
          headers: NO_CACHE_HTML_HEADERS,
        }
      )
    }

    const docTitle = doc?.title || 'Studio Incubator Programme Guide'
    const docFileName = doc?.fileName || 'Studio-Incubator-Programme-Guide.pdf'
    const fileUrl = doc?.fileUrl || 'https://www.studioincubator.com/downloads/Studio-Incubator-AI-Programme-Guide.pdf'
    const allowDownload = doc?.allowDownload !== false

    // If candidate or external tool attempts an explicit download request (?download=1 or ?dl=1) on a view-only doc
    const isExplicitDownloadReq =
      req.nextUrl.searchParams.get('download') === '1' ||
      req.nextUrl.searchParams.get('dl') === '1'

    if (isExplicitDownloadReq && !allowDownload) {
      return new NextResponse(
        renderRestrictedDownloadPage({
          documentTitle: docTitle,
          recipientEmail: link.recipientEmail,
          viewToken: token,
        }),
        {
          status: 403,
          headers: NO_CACHE_HTML_HEADERS,
        }
      )
    }

    // Check expiration
    const isExpired = new Date() > new Date(link.expiresAt)
    if (isExpired) {
      return new NextResponse(
        renderExpiredPage({
          documentTitle: docTitle,
          recipientEmail: link.recipientEmail,
          expiredAt: link.expiresAt,
          documentSlug: link.documentSlug,
        }),
        { status: 410, headers: NO_CACHE_HTML_HEADERS }
      )
    }

    // Telemetry update: record access
    const forwarded = req.headers.get('x-forwarded-for')
    const ip = forwarded ? forwarded.split(',')[0].trim() : req.headers.get('x-real-ip') || 'unknown'
    const userAgent = req.headers.get('user-agent') || 'unknown'

    await db
      .update(documentAccessLinks)
      .set({
        downloadCount: (link.downloadCount || 0) + 1,
        lastDownloadedAt: new Date(),
        lastIp: ip,
        lastUserAgent: userAgent.slice(0, 500),
      })
      .where(eq(documentAccessLinks.id, link.id))

    // Trigger candidate lifecycle journey automations for document engagement in background
    dispatchDocumentJourneyEvent({
      token: link.token,
      documentSlug: link.documentSlug,
      recipientEmail: link.recipientEmail,
      downloadCount: (link.downloadCount || 0) + 1,
      isView: Boolean(req.nextUrl.searchParams.get('view') === '1' || !allowDownload),
    }).catch((err) => console.warn('[DocumentAccess] Journey trigger error:', err))

    // Stream / Serve document directly so the underlying main URL is NEVER exposed in the browser
    let fileBuffer: Buffer | null = null
    let contentType = 'application/pdf'
    const isExternalUrl = fileUrl.startsWith('http://') || fileUrl.startsWith('https://')
    const cacheVersion = doc?.updatedAt ? new Date(doc.updatedAt).getTime() : Date.now()

    // 1. If fileUrl is an external/CDN URL (e.g. Cloudflare R2), fetch upstream FIRST with cache-busting
    // so replacing a document file immediately serves the new version instead of stale local files.
    if (isExternalUrl) {
      try {
        const sep = fileUrl.includes('?') ? '&' : '?'
        const bustUrl = `${fileUrl}${sep}v=${cacheVersion}`
        const upstreamRes = await fetch(bustUrl, { cache: 'no-store' })
        if (upstreamRes.ok) {
          const arrayBuf = await upstreamRes.arrayBuffer()
          const buf = Buffer.from(arrayBuf)
          // Validate that the returned buffer is actually binary/PDF and NOT an HTML error page
          const headerStr = buf.slice(0, 50).toString('utf8').trim()
          if (!headerStr.startsWith('<!DOCTYPE') && !headerStr.startsWith('<html') && !headerStr.includes('<head>')) {
            fileBuffer = buf
            const upstreamType = upstreamRes.headers.get('content-type')
            if (upstreamType && !upstreamType.includes('text/html')) {
              contentType = upstreamType
            }
          } else {
            console.warn(`[Route /d/${token}] Upstream at ${fileUrl} returned HTML instead of a document file.`)
          }
        }
      } catch (fetchErr) {
        console.error(`[Route /d/${token}] Upstream fetch failed for ${fileUrl}:`, fetchErr)
      }
    }

    // 2. Try reading from local public storage if fileUrl is relative or upstream fetch failed
    if (!fileBuffer) {
      const candidatePaths: string[] = []

      if (fileUrl.startsWith('/')) {
        candidatePaths.push(path.join(process.cwd(), 'public', decodeURIComponent(fileUrl.replace(/^\//, ''))))
      } else if (fileUrl.includes('/downloads/') || fileUrl.includes('/uploads/')) {
        try {
          const urlObj = new URL(fileUrl)
          candidatePaths.push(path.join(process.cwd(), 'public', decodeURIComponent(urlObj.pathname.replace(/^\//, ''))))
          const rawBasename = path.basename(urlObj.pathname)
          candidatePaths.push(path.join(process.cwd(), 'public', 'downloads', rawBasename))
          candidatePaths.push(path.join(process.cwd(), 'public', 'uploads', rawBasename))
        } catch {}
      }

      if (docFileName) {
        candidatePaths.push(path.join(process.cwd(), 'public', 'downloads', docFileName))
        candidatePaths.push(path.join(process.cwd(), 'public', 'uploads', docFileName))
        // Handle prefix variations (e.g. Studio-Incubator-Programme-Guide vs Studio-Incubator-AI-Programme-Guide)
        if (docFileName.includes('AI-')) {
          candidatePaths.push(path.join(process.cwd(), 'public', 'downloads', docFileName.replace('AI-', '')))
        } else {
          candidatePaths.push(path.join(process.cwd(), 'public', 'downloads', docFileName.replace('Programme-Guide', 'AI-Programme-Guide')))
        }
      }

      for (const candidate of candidatePaths) {
        if (fileBuffer) break
        try {
          fileBuffer = await fs.readFile(candidate)
        } catch {}
      }
    }

    if (!fileBuffer) {
      return new NextResponse(
        renderErrorPage('File Unavailable', 'The requested document file could not be retrieved. Please contact admissions support.'),
        { status: 404, headers: NO_CACHE_HTML_HEADERS }
      )
    }

    const safeFilename = encodeURIComponent(docFileName).replace(/['()]/g, escape)
    const isRawReq = req.nextUrl.searchParams.get('raw') === '1'

    // If client requested an explicit file download and downloading is permitted
    if (isExplicitDownloadReq && allowDownload) {
      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          'Content-Type': contentType,
          'Content-Disposition': `attachment; filename="${docFileName}"; filename*=UTF-8''${safeFilename}`,
          'Content-Length': String(fileBuffer.length),
          'Cache-Control': 'private, no-cache, no-store, must-revalidate, max-age=0',
          'Pragma': 'no-cache',
          'Expires': '0',
          'CDN-Cache-Control': 'no-store',
          'Cloudflare-CDN-Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
          'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet, noimageindex',
        },
      })
    }

    // If embedding raw PDF stream in the secure reader
    if (isRawReq) {
      // If document is view-only, prevent direct browser navigation to the raw PDF stream
      if (!allowDownload) {
        const secFetchDest = req.headers.get('sec-fetch-dest')
        const accept = req.headers.get('accept') || ''
        if (secFetchDest === 'document' || (accept.includes('text/html') && !accept.includes('application/pdf'))) {
          return NextResponse.redirect(new URL(`/d/${token}`, req.url))
        }
      }

      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          'Content-Type': contentType,
          'Content-Disposition': `inline; filename="${docFileName}"; filename*=UTF-8''${safeFilename}`,
          'Content-Length': String(fileBuffer.length),
          'Cache-Control': 'private, no-cache, no-store, must-revalidate, max-age=0',
          'Pragma': 'no-cache',
          'Expires': '0',
          'CDN-Cache-Control': 'no-store',
          'Cloudflare-CDN-Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
          'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet, noimageindex',
        },
      })
    }

    // Default: Render the Studio Incubator Secure Canvas Document Reader with right-click protection & security headers
    return new NextResponse(
      renderSecureDocumentPage({
        documentTitle: docTitle,
        fileName: docFileName,
        recipientEmail: link.recipientEmail,
        viewToken: token,
        allowDownload,
        fileSize: fileBuffer.length,
      }),
      {
        status: 200,
        headers: NO_CACHE_HTML_HEADERS,
      }
    )
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    return new NextResponse(renderErrorPage('Download Error', errorMsg), {
      status: 500,
      headers: NO_CACHE_HTML_HEADERS,
    })
  }
}
