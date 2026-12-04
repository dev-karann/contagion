import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'

const MIME_MAP: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.pdf': 'application/pdf',
  '.ico': 'image/x-icon',
  '.bmp': 'image/bmp',
  '.tiff': 'image/tiff',
  '.tif': 'image/tiff',
  '.heic': 'image/heic',
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
  '.mkv': 'video/x-matroska',
  '.m4v': 'video/mp4',
  '.avi': 'video/x-msvideo',
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path?: string[] }> }
) {
  try {
    const { path: rawPathSegments } = await context.params
    if (!rawPathSegments || rawPathSegments.length === 0) {
      return new NextResponse('File not found', { status: 404 })
    }

    // Clean query strings (?v=...) and hash fragments from segments, then prevent directory traversal
    const safeSegments = rawPathSegments.map((s) => {
      const clean = s.split('?')[0].split('#')[0]
      return path.basename(clean)
    })

    const publicRoot = path.join(process.cwd(), 'public')
    const uploadsBase = path.join(publicRoot, 'uploads')
    const relativeTarget = path.join(...safeSegments)
    const absoluteUploadsPath = path.join(uploadsBase, relativeTarget)

    let fileBuffer: Buffer | null = null
    let resolvedFilePath = absoluteUploadsPath

    // 1. Try reading exact path inside public/uploads
    if (absoluteUploadsPath.startsWith(uploadsBase)) {
      try {
        fileBuffer = await fs.readFile(/*turbopackIgnore: true*/ absoluteUploadsPath)
      } catch {
        fileBuffer = null
      }
    }

    // 2. If not found in uploads, check other public subdirectories (images, email-assets, videos)
    if (!fileBuffer) {
      const firstSegment = safeSegments[0]
      const candidatePaths: string[] = []

      if (firstSegment === 'local-images') {
        const subRel = safeSegments.slice(1)
        candidatePaths.push(path.join(publicRoot, 'images', ...subRel))
        candidatePaths.push(path.join(publicRoot, 'images', 'studio', ...subRel))
        candidatePaths.push(path.join(publicRoot, 'images', 'blog', ...subRel))
        candidatePaths.push(path.join(publicRoot, 'images', 'logos', ...subRel))
      } else if (firstSegment === 'images') {
        const subRel = safeSegments.slice(1)
        candidatePaths.push(path.join(publicRoot, 'images', ...subRel))
      } else if (firstSegment === 'email-assets') {
        const subRel = safeSegments.slice(1)
        candidatePaths.push(path.join(publicRoot, 'email-assets', ...subRel))
      } else if (firstSegment === 'videos') {
        const subRel = safeSegments.slice(1)
        candidatePaths.push(path.join(publicRoot, 'videos', ...subRel))
      } else {
        // Fallback candidate paths directly in public/images or public
        candidatePaths.push(path.join(publicRoot, 'images', ...safeSegments))
        candidatePaths.push(path.join(publicRoot, 'email-assets', ...safeSegments))
        candidatePaths.push(path.join(publicRoot, 'videos', ...safeSegments))
      }

      for (const cand of candidatePaths) {
        if (cand.startsWith(publicRoot)) {
          try {
            fileBuffer = await fs.readFile(/*turbopackIgnore: true*/ cand)
            resolvedFilePath = cand
            break
          } catch {
            // continue searching
          }
        }
      }
    }

    // 3. Fallback: fuzzy match against timestamp prefixes (^\d+-) or timestamp suffixes (_YYYYMMDD_HHmmss, _\d+)
    if (!fileBuffer) {
      const targetFilename = safeSegments[safeSegments.length - 1]
      const dotIdx = targetFilename.lastIndexOf('.')
      const rawExt = dotIdx !== -1 ? targetFilename.slice(dotIdx).toLowerCase() : ''
      const rawBase = dotIdx !== -1 ? targetFilename.slice(0, dotIdx) : targetFilename
      const cleanBase = rawBase
        .replace(/^\d+-/, '')
        .replace(/_\d{8}_\d{6}$/, '')
        .replace(/_\d{10,14}$/, '')
        .toLowerCase()

      const searchDirs = [
        path.dirname(absoluteUploadsPath),
        uploadsBase,
        path.join(publicRoot, 'images'),
        path.join(publicRoot, 'images', 'studio'),
        path.join(publicRoot, 'images', 'blog'),
        path.join(publicRoot, 'email-assets'),
      ]

      for (const dir of searchDirs) {
        if (!dir.startsWith(publicRoot)) continue
        try {
          const filesInDir = await fs.readdir(/*turbopackIgnore: true*/ dir)
          const matched = filesInDir.find((f) => {
            if (f.toLowerCase() === targetFilename.toLowerCase()) return true
            const fDot = f.lastIndexOf('.')
            const fExt = fDot !== -1 ? f.slice(fDot).toLowerCase() : ''
            const fBase = fDot !== -1 ? f.slice(0, fDot) : f
            const fCleanBase = fBase
              .replace(/^\d+-/, '')
              .replace(/_\d{8}_\d{6}$/, '')
              .replace(/_\d{10,14}$/, '')
              .toLowerCase()

            if (fExt !== rawExt) return false
            return fCleanBase === cleanBase || f.toLowerCase().endsWith(targetFilename.toLowerCase())
          })

          if (matched) {
            const matchedPath = path.join(/*turbopackIgnore: true*/ dir, matched)
            fileBuffer = await fs.readFile(/*turbopackIgnore: true*/ matchedPath)
            resolvedFilePath = matchedPath
            break
          }
        } catch {
          // directory does not exist or unreadable, continue
        }
      }
    }

    if (!fileBuffer) {
      return new NextResponse('File not found', { status: 404 })
    }

    // Extract clean extension and ensure correct image/video MIME type
    const cleanExt = path.extname(resolvedFilePath.split('?')[0]).toLowerCase()
    let contentType = MIME_MAP[cleanExt]
    if (!contentType) {
      if (['.jpg', '.jpeg'].includes(cleanExt)) contentType = 'image/jpeg'
      else if (cleanExt === '.png') contentType = 'image/png'
      else if (cleanExt === '.webp') contentType = 'image/webp'
      else if (cleanExt === '.svg') contentType = 'image/svg+xml'
      else if (cleanExt === '.gif') contentType = 'image/gif'
      else if (cleanExt === '.avif') contentType = 'image/avif'
      else if (cleanExt === '.pdf') contentType = 'application/pdf'
      else if (['.mp4', '.m4v'].includes(cleanExt)) contentType = 'video/mp4'
      else if (cleanExt === '.webm') contentType = 'video/webm'
      else if (cleanExt === '.mov') contentType = 'video/quicktime'
      else contentType = 'application/octet-stream'
    }

    return new NextResponse(fileBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Disposition': 'inline',
      },
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error serving file'
    return new NextResponse(msg, { status: 500 })
  }
}
