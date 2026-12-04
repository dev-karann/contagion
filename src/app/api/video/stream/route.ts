import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { resolveSafePublicPath } from '@/lib/security/urlGuard'

/**
 * Secure Video Streaming API Endpoint
 *
 * Prevents direct browser URL downloads by validating:
 * 1. Sec-Fetch-Dest & Sec-Fetch-Mode (blocks top-level tab paste/navigation).
 * 2. Origin/Referer matching.
 * 3. Supports HTTP 206 Partial Content (Byte Range requests) for instant timeline scrubbing.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const rawSrc = searchParams.get('src')

  if (!rawSrc) {
    return new NextResponse('Missing video source parameter.', { status: 400 })
  }

  // 1. Download Prevention: Block direct address bar paste / tab navigation
  const secFetchDest = req.headers.get('sec-fetch-dest')
  const secFetchMode = req.headers.get('sec-fetch-mode')
  const referer = req.headers.get('referer')
  const host = req.headers.get('host') || ''

  // When a user pastes URL directly into a new tab:
  // sec-fetch-dest is 'document', sec-fetch-mode is 'navigate', and referer is null/empty.
  const isDirectTabNavigation =
    secFetchDest === 'document' ||
    secFetchMode === 'navigate' ||
    (!referer && process.env.NODE_ENV === 'production')

  const isUnauthorizedReferer =
    referer &&
    !referer.includes(host) &&
    !referer.includes('localhost') &&
    !referer.includes('127.0.0.1') &&
    !referer.includes('studioincubator.com')

  if (isDirectTabNavigation || isUnauthorizedReferer) {
    return new NextResponse(
      'Access Denied: Direct video downloads and external embedding are restricted. Please watch on studioincubator.com.',
      {
        status: 403,
        headers: {
          'Content-Type': 'text/plain',
          'X-Content-Type-Options': 'nosniff',
        },
      }
    )
  }

  // 2. Resolve target file safely (Strict path traversal guard)
  const safeFilePath = resolveSafePublicPath(rawSrc)
  if (!safeFilePath || !fs.existsSync(safeFilePath)) {
    return new NextResponse('Video asset not found.', { status: 404 })
  }

  const stat = fs.statSync(safeFilePath)
  const fileSize = stat.size
  const range = req.headers.get('range')

  // Detect mime type
  const ext = path.extname(safeFilePath).toLowerCase()
  const mimeTypes: Record<string, string> = {
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.ogg': 'video/ogg',
    '.mov': 'video/quicktime',
    '.m4v': 'video/mp4',
  }
  const contentType = mimeTypes[ext] || 'video/mp4'

  // 3. Handle HTTP 206 Range Request (Timeline seeking / fast streaming)
  if (range) {
    const parts = range.replace(/bytes=/, '').split('-')
    const start = parseInt(parts[0], 10)
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1
    const chunkSize = end - start + 1

    const fileStream = fs.createReadStream(safeFilePath, { start, end })

    // Node Stream to Web ReadableStream
    const readable = new ReadableStream({
      start(controller) {
        fileStream.on('data', (chunk) => controller.enqueue(chunk))
        fileStream.on('end', () => controller.close())
        fileStream.on('error', (err) => controller.error(err))
      },
      cancel() {
        fileStream.destroy()
      },
    })

    return new NextResponse(readable, {
      status: 206,
      headers: {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize.toString(),
        'Content-Type': contentType,
        'Content-Disposition': 'inline', // Instructs browser NOT to trigger download prompt
        'Cache-Control': 'private, no-transform, max-age=86400',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  }

  // 4. Full file streaming (Initial metadata / direct read)
  const fileStream = fs.createReadStream(safeFilePath)
  const readable = new ReadableStream({
    start(controller) {
      fileStream.on('data', (chunk) => controller.enqueue(chunk))
      fileStream.on('end', () => controller.close())
      fileStream.on('error', (err) => controller.error(err))
    },
    cancel() {
      fileStream.destroy()
    },
  })

  return new NextResponse(readable, {
    status: 200,
    headers: {
      'Content-Length': fileSize.toString(),
      'Content-Type': contentType,
      'Accept-Ranges': 'bytes',
      'Content-Disposition': 'inline',
      'Cache-Control': 'private, no-transform, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
