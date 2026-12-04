import { db } from '@/db'
import { mediaAssets, mediaFolders } from '@/db/schema'
import { eq, or, ilike, desc, sql } from 'drizzle-orm'
import sharp from 'sharp'
import path from 'path'
import fs from 'fs/promises'
import { fetchInternalCampusSettings } from '@/lib/settings/campusSettingsService'
import { uploadToR2 } from '@/lib/r2'
import { isAllowedExternalUrl } from '@/lib/security/urlGuard'

export interface AiMediaSearchResult {
  id: number
  filename: string
  publicUrl: string
  altText: string | null
  width: number | null
  height: number | null
  filesize: number
  folderSlug?: string
}

export interface UploadMediaFromUrlInput {
  url: string
  filename?: string
  altText?: string
  folderSlug?: string
}

export async function searchMediaForAi(
  query?: string,
  folderSlug: string = 'blog-assets'
): Promise<{ success: boolean; data: AiMediaSearchResult[]; error?: string }> {
  try {
    let targetFolderId: number | null = null
    if (folderSlug && folderSlug !== 'all') {
      const [folder] = await db
        .select()
        .from(mediaFolders)
        .where(eq(mediaFolders.slug, folderSlug))
        .limit(1)

      if (folder) {
        targetFolderId = folder.id
      }
    }

    const conditions = []
    if (targetFolderId !== null) {
      conditions.push(eq(mediaAssets.folderId, targetFolderId))
    }

    if (query && query.trim()) {
      const q = `%${query.trim()}%`
      conditions.push(or(ilike(mediaAssets.filename, q), ilike(mediaAssets.altText, q)))
    }

    const baseQuery = db.select().from(mediaAssets)
    const rows =
      conditions.length > 0
        ? await baseQuery
            .where(
              conditions.length === 1
                ? conditions[0]
                : sql`${conditions[0]} AND ${conditions[1]}`
            )
            .orderBy(desc(mediaAssets.createdAt))
            .limit(30)
        : await baseQuery.orderBy(desc(mediaAssets.createdAt)).limit(30)

    const results: AiMediaSearchResult[] = rows.map((r) => ({
      id: r.id,
      filename: r.filename,
      publicUrl: r.publicUrl,
      altText: r.altText,
      width: r.width,
      height: r.height,
      filesize: r.filesize,
      folderSlug,
    }))

    return { success: true, data: results }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg, data: [] }
  }
}

export async function uploadMediaFromUrl(
  input: UploadMediaFromUrlInput
): Promise<{
  success: boolean
  url?: string
  filename?: string
  altText?: string
  width?: number
  height?: number
  filesize?: number
  error?: string
}> {
  try {
    const rawUrl = input.url?.trim()
    if (!rawUrl || !isAllowedExternalUrl(rawUrl)) {
      return {
        success: false,
        error: 'A valid public http/https image URL is required.',
      }
    }

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)

    let response: Response
    try {
      response = await fetch(rawUrl, {
        signal: controller.signal,
        redirect: 'error',
        headers: {
          'User-Agent': 'StudioIncubator-AI-Gateway/1.0',
        },
      })
    } finally {
      clearTimeout(timeout)
    }

    if (!response.ok) {
      return {
        success: false,
        error: `Failed to download image from URL (HTTP ${response.status}: ${response.statusText}).`,
      }
    }

    const contentType = response.headers.get('content-type') || ''
    if (!contentType.includes('image/') && !contentType.includes('octet-stream')) {
      return {
        success: false,
        error: `Invalid content type: '${contentType}'. URL must return an image.`,
      }
    }

    const arrayBuffer = await response.arrayBuffer()
    const inputBuffer = Buffer.from(arrayBuffer)

    const image = sharp(inputBuffer)
    const metadata = await image.metadata()

    if (metadata.width && metadata.width > 1600) {
      image.resize(1600, null, { withoutEnlargement: true })
    }

    const webpBuffer = await image.webp({ quality: 85 }).toBuffer()
    const finalMeta = await sharp(webpBuffer).metadata()
    const width = finalMeta.width || metadata.width || 1200
    const height = finalMeta.height || metadata.height || 800

    let baseName = 'blog-image'
    if (input.filename && input.filename.trim()) {
      baseName = input.filename.trim().replace(/\.[^/.]+$/, '')
    } else {
      try {
        const urlObj = new URL(rawUrl)
        const segments = urlObj.pathname.split('/')
        const last = segments[segments.length - 1]
        if (last && last.includes('.')) {
          baseName = last.replace(/\.[^/.]+$/, '')
        }
      } catch {
        // ignore
      }
    }

    const sanitizedBase = baseName
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 50)
    const filename = `${Date.now()}-${sanitizedBase}.webp`
    const targetFolderSlug =
      (input.folderSlug || 'blog-assets').replace(/[^a-z0-9_-]/gi, '') || 'blog-assets'

    let [folder] = await db
      .select()
      .from(mediaFolders)
      .where(eq(mediaFolders.slug, targetFolderSlug))
      .limit(1)

    if (!folder) {
      const [newFolder] = await db
        .insert(mediaFolders)
        .values({
          name: 'Blog & Editorial',
          slug: targetFolderSlug,
          path: `/${targetFolderSlug}`,
        })
        .onConflictDoNothing()
        .returning()
      folder = newFolder
    }

    const key = `${targetFolderSlug}/${filename}`
    let publicUrl = `/uploads/${key}`

    const uploadDir = path.join(process.cwd(), 'public', 'uploads', targetFolderSlug)
    await fs.mkdir(uploadDir, { recursive: true })
    await fs.writeFile(path.join(uploadDir, filename), webpBuffer)

    try {
      const settings = await fetchInternalCampusSettings()
      if (settings && settings.storageDriver === 'r2' && settings.r2AccountId) {
        const r2Res = await uploadToR2(
          key,
          webpBuffer,
          'image/webp',
          { originalUrl: rawUrl, uploadedBy: 'AI-Gateway' },
          {
            bucket: settings.storageBucket,
            accountId: settings.r2AccountId,
            accessKeyId: settings.r2AccessKeyId,
            secretAccessKey: settings.r2SecretAccessKey,
            customDomain: settings.r2CustomDomain,
            publicUrl: settings.publicEdgeUrl,
          }
        )
        if (r2Res?.publicUrl) {
          publicUrl = r2Res.publicUrl
        }
      }
    } catch (r2Err) {
      console.warn('[AI Media] R2 upload skipped, using local fallback:', r2Err)
    }

    const altText = input.altText?.trim() || sanitizedBase.replace(/-/g, ' ')

    await db.insert(mediaAssets).values({
      folderId: folder ? folder.id : null,
      key,
      filename,
      publicUrl,
      mimeType: 'image/webp',
      filesize: webpBuffer.length,
      width,
      height,
      altText,
    })

    return {
      success: true,
      url: publicUrl,
      filename,
      altText,
      width,
      height,
      filesize: webpBuffer.length,
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg }
  }
}
