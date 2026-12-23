'use server'

import { eq, desc, ilike, or, sql, inArray, isNull } from 'drizzle-orm'
import { db } from '@/db'
import { mediaFolders, mediaAssets } from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { uploadToR2, deleteFromR2, listR2Objects } from '@/lib/r2'
import { buildR2DeliveryUrls, purgeCloudflareCacheUrls } from '@/lib/cloudflareCache'
import { fetchInternalCampusSettings } from '@/lib/settings/campusSettingsService'
import { getAdminSession, requireAdminSession } from '@/lib/adminAuth'
import { revalidatePath } from 'next/cache'
import sharp from 'sharp'
import {
  buildSafeStorageFilename,
  cleanTitleFromFilename,
  encodeStorageKeyForUrl,
} from '@/lib/mediaUtils'
import { logger, serializeError } from '@/lib/logger'

export interface MediaFolderItem {
  id: number
  name: string
  slug: string
  parentId: number | null
  path: string
  assetCount: number
  createdAt: string
}

export interface MediaAssetItem {
  id: number
  folderId: number | null
  key: string
  filename: string
  publicUrl: string
  mimeType: string
  filesize: number
  width: number | null
  height: number | null
  altText: string | null
  fileHash?: string | null
  createdAt: string
}

const DEFAULT_FOLDERS = [
  { name: 'Site Assets', slug: 'site-assets', path: '/site-assets' },
  { name: 'Email & Templates', slug: 'email-assets', path: '/email-assets' },
  { name: 'SEO & Social', slug: 'seo-social', path: '/seo-social' },
  { name: 'Campus & Studio', slug: 'campus-studio', path: '/campus-studio' },
  { name: 'Student Work', slug: 'student-work', path: '/student-work' },
  { name: 'Applicant Videos', slug: 'applicant-videos', path: '/applicant-videos' },
  { name: 'Faculty & Mentors', slug: 'faculty', path: '/faculty' },
  { name: 'Blog & Editorial', slug: 'blog-assets', path: '/blog-assets' },
  { name: 'Documents & Syllabi', slug: 'documents', path: '/documents' },
]

// In-memory fallback in case Postgres is temporarily unreachable during development
let memoryFolders: MediaFolderItem[] = DEFAULT_FOLDERS.map((f, idx) => ({
  id: idx + 1,
  name: f.name,
  slug: f.slug,
  parentId: null,
  path: f.path,
  assetCount: 0,
  createdAt: new Date().toISOString(),
}))

let memoryAssets: MediaAssetItem[] = []

/**
 * Fetch all media folders and asset counts. Auto-seeds default folders if empty.
 */
export async function getMediaFolders(): Promise<MediaFolderItem[]> {
  const session = await getAdminSession()
  if (!session) return []

  try {
    await ensureDatabaseSchema()
    let rows = await db.select().from(mediaFolders).orderBy(mediaFolders.id)

    // Auto-seed default folders if empty or missing
    if (rows.length === 0) {
      const seeded: typeof rows = []
      for (const def of DEFAULT_FOLDERS) {
        const [inserted] = await db
          .insert(mediaFolders)
          .values({
            name: def.name,
            slug: def.slug,
            path: def.path,
          })
          .returning()
        if (inserted) seeded.push(inserted)
      }
      rows = seeded
    } else {
      // Ensure newly added default folders (e.g. site-assets, seo-social) exist
      for (const def of DEFAULT_FOLDERS) {
        if (!rows.some((r) => r.slug === def.slug)) {
          try {
            const [inserted] = await db
              .insert(mediaFolders)
              .values({
                name: def.name,
                slug: def.slug,
                path: def.path,
              })
              .returning()
            if (inserted) rows.push(inserted)
          } catch {
            // ignore duplicate race
          }
        }
      }
    }

    // Asset counts per folder
    const counts = await db
      .select({
        folderId: mediaAssets.folderId,
        count: sql<number>`count(*)::int`,
      })
      .from(mediaAssets)
      .groupBy(mediaAssets.folderId)

    const countMap = new Map<number | null, number>()
    for (const c of counts) {
      countMap.set(c.folderId, Number(c.count) || 0)
    }

    const mapped = rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      parentId: r.parentId,
      path: r.path,
      assetCount: countMap.get(r.id) || 0,
      createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
    }))

    // Add dedicated "Others" folder for unassigned / root assets (where folderId is null)
    mapped.push({
      id: 0,
      name: 'Others',
      slug: 'others',
      parentId: null,
      path: '/others',
      assetCount: countMap.get(null) || 0,
      createdAt: new Date().toISOString(),
    })

    return mapped
  } catch (err) {
    console.warn('[getMediaFolders] DB query failed, falling back to memory state:', err)
    const unassignedMemCount = memoryAssets.filter((a) => !a.folderId).length
    const memList = memoryFolders.map((f) => ({
      ...f,
      assetCount: memoryAssets.filter((a) => a.folderId === f.id).length,
    }))
    if (!memList.some((f) => f.slug === 'others')) {
      memList.push({
        id: 0,
        name: 'Others',
        slug: 'others',
        parentId: null,
        path: '/others',
        assetCount: unassignedMemCount,
        createdAt: new Date().toISOString(),
      })
    }
    return memList
  }
}

/**
 * Create a new folder or subfolder
 */
export async function createMediaFolderAction(input: {
  name: string
  parentId?: number | null
}): Promise<{ success: boolean; folder?: MediaFolderItem; error?: string }> {
  const session = await getAdminSession()
  if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }

  const name = input.name.trim()
  if (!name) {
    return { success: false, error: 'Folder name is required' }
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  let computedPath = `/${slug}`

  try {
    if (input.parentId) {
      const [parent] = await db
        .select()
        .from(mediaFolders)
        .where(eq(mediaFolders.id, input.parentId))
        .limit(1)

      if (parent) {
        computedPath = `${parent.path.replace(/\/$/, '')}/${slug}`
      }
    }

    const [inserted] = await db
      .insert(mediaFolders)
      .values({
        name,
        slug,
        parentId: input.parentId ?? null,
        path: computedPath,
      })
      .returning()

    if (!inserted) {
      return { success: false, error: 'Failed to create folder' }
    }

    const created: MediaFolderItem = {
      id: inserted.id,
      name: inserted.name,
      slug: inserted.slug,
      parentId: inserted.parentId,
      path: inserted.path,
      assetCount: 0,
      createdAt: inserted.createdAt ? new Date(inserted.createdAt).toISOString() : new Date().toISOString(),
    }

    try {
      revalidatePath('/admin/media')
    } catch {
      // ignore when invoked from script or outside request
    }
    return { success: true, folder: created }
  } catch (err: unknown) {
    console.warn('[createMediaFolderAction] DB error, using memory fallback:', err)
    const newId = memoryFolders.length > 0 ? Math.max(...memoryFolders.map((f) => f.id)) + 1 : 1
    const created: MediaFolderItem = {
      id: newId,
      name,
      slug,
      parentId: input.parentId ?? null,
      path: computedPath,
      assetCount: 0,
      createdAt: new Date().toISOString(),
    }
    memoryFolders.push(created)
    try {
      revalidatePath('/admin/media')
    } catch {
      // ignore when invoked from script or outside request
    }
    return { success: true, folder: created }
  }
}

/**
 * Fetch media assets for a folder (or all folders) with optional search filter
 */
export async function getMediaAssets(params: {
  folderId?: number | null
  folderSlug?: string | null
  search?: string
}): Promise<MediaAssetItem[]> {
  const session = await getAdminSession()
  if (!session) return []

  try {
    await ensureDatabaseSchema()
    let targetFolderId = params.folderId

    if (targetFolderId === undefined && params.folderSlug) {
      const [folder] = await db
        .select()
        .from(mediaFolders)
        .where(eq(mediaFolders.slug, params.folderSlug))
        .limit(1)
      if (folder) {
        targetFolderId = folder.id
      }
    }

    const conditions = []

    if (params.folderSlug === 'others' || params.folderSlug === 'unassigned' || targetFolderId === 0 || targetFolderId === null) {
      conditions.push(sql`${mediaAssets.folderId} IS NULL`)
    } else if (params.folderSlug === 'all') {
      // No folder filter: return all
    } else if (targetFolderId !== undefined) {
      conditions.push(eq(mediaAssets.folderId, targetFolderId))
    }

    if (params.search && params.search.trim()) {
      const q = `%${params.search.trim()}%`
      conditions.push(or(ilike(mediaAssets.filename, q), ilike(mediaAssets.altText, q)))
    }

    let query = db.select().from(mediaAssets)
    if (conditions.length === 1) {
      query = query.where(conditions[0]) as typeof query
    } else if (conditions.length > 1) {
      query = query.where(sql`${conditions[0]} AND ${conditions[1]}`) as typeof query
    }

    let rows = await query.orderBy(desc(mediaAssets.createdAt))

    // Auto-sync from R2 if database has no media assets at all
    if (rows.length === 0 && !params.search) {
      try {
        const [totalCount] = await db.select({ count: sql<number>`count(*)::int` }).from(mediaAssets)
        if (!totalCount || Number(totalCount.count) === 0) {
          await syncMediaWithR2Action()
          rows = await query.orderBy(desc(mediaAssets.createdAt))
        }
      } catch (syncErr) {
        console.warn('[getMediaAssets] Auto-sync check failed:', syncErr)
      }
    }

    return rows.map((r) => ({
      id: r.id,
      folderId: r.folderId,
      key: r.key,
      filename: r.filename,
      publicUrl: r.publicUrl ? r.publicUrl.split('?')[0] : r.publicUrl,
      mimeType: r.mimeType,
      filesize: r.filesize,
      width: r.width,
      height: r.height,
      altText: r.altText,
      fileHash: r.fileHash,
      createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
    }))
  } catch (err) {
    console.warn('[getMediaAssets] DB error, using memory fallback:', err)
    let filtered = [...memoryAssets]
    if (params.folderSlug === 'others' || params.folderSlug === 'unassigned' || params.folderId === 0 || params.folderId === null) {
      filtered = filtered.filter((a) => !a.folderId)
    } else if (params.folderSlug === 'all') {
      // Keep all assets across all folders
    } else if (params.folderId !== undefined && params.folderId !== null) {
      filtered = filtered.filter((a) => a.folderId === params.folderId)
    }
    if (params.search && params.search.trim()) {
      const q = params.search.trim().toLowerCase()
      filtered = filtered.filter(
        (a) =>
          a.filename.toLowerCase().includes(q) ||
          (a.altText && a.altText.toLowerCase().includes(q))
      )
    }
    return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }
}

/**
 * Fetch all available media assets in the dedicated 'email-assets' folder.
 * Used by template image detector to auto-detect and link already uploaded images.
 */
export async function getExistingEmailAssetsAction(): Promise<{
  success: boolean
  assets: Array<{ id: number; filename: string; publicUrl: string; key: string }>
}> {
  const session = await getAdminSession()
  if (!session) return { success: false, assets: [] }

  try {
    const list = await getMediaAssets({ folderSlug: 'email-assets' })
    return {
      success: true,
      assets: list.map((a) => ({
        id: a.id,
        filename: a.filename,
        publicUrl: a.publicUrl,
        key: a.key,
      })),
    }
  } catch (err: unknown) {
    console.warn('[getExistingEmailAssetsAction] Error fetching email assets:', err)
    return { success: false, assets: [] }
  }
}

/**
 * Upload an asset to Cloudflare R2 and save record in custom_media_assets
 */
export async function uploadMediaAssetAction(
  formData: FormData
): Promise<{ success: boolean; asset?: MediaAssetItem; error?: string }> {
  try {
    await requireAdminSession()
    const file = formData.get('file') as File | null
    if (!file || !(file instanceof File) || file.size === 0) {
      return { success: false, error: 'No valid file provided' }
    }

    const folderIdRaw = formData.get('folderId')
    let folderId = folderIdRaw ? Number(folderIdRaw) : null
    const folderSlug = (formData.get('folderSlug') as string) || 'campus-studio'
    const altText = (formData.get('altText') as string) || null
    const destination = (formData.get('destination') as 'r2' | 'local') || null
    const customFilename = (formData.get('filename') as string)?.trim()
    const finalFilename = customFilename || file.name

    // If folderId is not provided, resolve or auto-create the dedicated folder record by folderSlug
    if (!folderId && folderSlug && folderSlug !== 'others' && folderSlug !== 'unassigned') {
      try {
        const [existingFolder] = await db
          .select()
          .from(mediaFolders)
          .where(eq(mediaFolders.slug, folderSlug))
          .limit(1)
        if (existingFolder) {
          folderId = existingFolder.id
        } else {
          const folderName =
            folderSlug === 'email-assets'
              ? 'Email & Templates'
              : folderSlug
                  .split('-')
                  .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                  .join(' ')
          const [newFolder] = await db
            .insert(mediaFolders)
            .values({
              name: folderName,
              slug: folderSlug,
              path: `/${folderSlug}`,
            })
            .returning()
          if (newFolder) {
            folderId = newFolder.id
          }
        }
      } catch (fErr) {
        console.warn('[uploadMediaAssetAction] Folder lookup/create error:', fErr)
      }
    }

    // Allowed types check - support all standard image, video, and document formats
    const ext = (finalFilename.split('.').pop() || '').toLowerCase()
    const isImage =
      file.type.startsWith('image/') ||
      ['jpg', 'jpeg', 'png', 'webp', 'svg', 'gif', 'avif', 'ico', 'bmp', 'tiff', 'tif', 'heic', 'jfif'].includes(ext)
    const isPdf = file.type === 'application/pdf' || ext === 'pdf'
    const isVideo =
      file.type.startsWith('video/') ||
      ['mp4', 'webm', 'mov', 'mkv', 'm4v', 'avi', 'wmv', 'flv'].includes(ext)

    if (!isImage && !isPdf && !isVideo) {
      return {
        success: false,
        error: `Unsupported file type (${file.type || ext}). Allowed: Images (PNG, JPG, WebP, SVG, GIF, AVIF, ICO, BMP, TIFF), Documents (PDF), and Videos (MP4, WebM, MOV, MKV, M4V, AVI).`,
      }
    }

    // Size limit: 250MB for videos, 50MB for images & PDFs
    const MAX_SIZE = isVideo ? 250 * 1024 * 1024 : 50 * 1024 * 1024
    if (file.size > MAX_SIZE) {
      return {
        success: false,
        error: `File size exceeds maximum allowed limit of ${isVideo ? '250MB' : '50MB'}.`,
      }
    }

    let resolvedMime = file.type
    if (!resolvedMime || resolvedMime === 'application/octet-stream') {
      if (['mp4', 'm4v'].includes(ext)) resolvedMime = 'video/mp4'
      else if (ext === 'webm') resolvedMime = 'video/webm'
      else if (ext === 'mov') resolvedMime = 'video/quicktime'
      else if (ext === 'mkv') resolvedMime = 'video/x-matroska'
      else if (ext === 'avi') resolvedMime = 'video/x-msvideo'
      else if (ext === 'pdf') resolvedMime = 'application/pdf'
      else if (['jpg', 'jpeg', 'jfif'].includes(ext)) resolvedMime = 'image/jpeg'
      else if (ext === 'png') resolvedMime = 'image/png'
      else if (ext === 'webp') resolvedMime = 'image/webp'
      else if (ext === 'svg') resolvedMime = 'image/svg+xml'
      else if (ext === 'gif') resolvedMime = 'image/gif'
      else if (ext === 'avif') resolvedMime = 'image/avif'
      else if (ext === 'ico') resolvedMime = 'image/x-icon'
      else if (ext === 'bmp') resolvedMime = 'image/bmp'
      else if (['tiff', 'tif'].includes(ext)) resolvedMime = 'image/tiff'
      else if (ext === 'heic') resolvedMime = 'image/heic'
      else resolvedMime = isVideo ? 'video/mp4' : 'application/octet-stream'
    }

    const buffer = Buffer.from(await file.arrayBuffer())

    // Read image dimensions if applicable
    let width: number | null = null
    let height: number | null = null
    if (isImage && !file.type.includes('svg')) {
      try {
        const meta = await sharp(buffer).metadata()
        width = meta.width ?? null
        height = meta.height ?? null
      } catch (dimErr) {
        console.warn('Could not extract image dimensions:', dimErr)
      }
    }

    // Auto-derive clean alt text if not provided by user
    const fallbackTitle = cleanTitleFromFilename(finalFilename)
    const finalAltText = altText?.trim() || fallbackTitle

    // Calculate cryptographic SHA-256 content hash
    const crypto = await import('crypto')
    const fileHash = crypto.createHash('sha256').update(buffer).digest('hex')

    // Clean folder prefix and key with datetime + random suffix
    const isOthers = folderSlug === 'others' || folderSlug === 'unassigned' || folderId === 0
    const cleanFolder = isOthers ? '' : (folderSlug.replace(/^\/+|\/+$/g, '') || 'campus-studio')

    const { filenameWithSuffix } = buildSafeStorageFilename(finalFilename)
    const key = cleanFolder ? `${cleanFolder}/${filenameWithSuffix}` : filenameWithSuffix
    const finalFolderId = isOthers ? null : folderId

    const settings = await fetchInternalCampusSettings()
    const targetDriver = destination || settings.storageDriver || 'r2'
    let uploadRes: { key: string; publicUrl: string }

    if (targetDriver === 'local') {
      const fs = await import('fs/promises')
      const path = await import('path')
      const uploadDir = cleanFolder
        ? path.join(process.cwd(), 'public', 'uploads', cleanFolder)
        : path.join(process.cwd(), 'public', 'uploads')
      await fs.mkdir(uploadDir, { recursive: true })
      const filePath = path.join(uploadDir, filenameWithSuffix)
      await fs.writeFile(filePath, buffer)
      const pubUrl = `/uploads/${key}`
      uploadRes = { key, publicUrl: pubUrl }
      logger.info('media.upload', 'Saved media asset locally', {
        key,
        filename: finalFilename,
        filesize: file.size,
        mimeType: resolvedMime,
        publicUrl: pubUrl,
      })
    } else {
      // Upload to Cloudflare R2
      try {
        uploadRes = await uploadToR2(
          key,
          buffer,
          resolvedMime,
          {
            originalFilename: finalFilename,
            altText: finalAltText,
            uploadedAt: new Date().toISOString(),
          },
          {
            bucket: settings.storageBucket,
            accountId: settings.r2AccountId,
            accessKeyId: settings.r2AccessKeyId,
            secretAccessKey: settings.r2SecretAccessKey,
            customDomain: settings.r2CustomDomain,
            publicUrl: settings.publicEdgeUrl,
          }
        )
        if (settings.r2CustomDomain && settings.r2CustomDomain.trim()) {
          const rawDomain = settings.r2CustomDomain.trim().replace(/\/$/, '')
          const domain = rawDomain.startsWith('http') ? rawDomain : `https://${rawDomain}`
          uploadRes.publicUrl = `${domain}/${encodeStorageKeyForUrl(key)}`
        }
        logger.info('media.upload', 'Uploaded media asset to Cloudflare R2', {
          key: uploadRes.key,
          filename: finalFilename,
          filesize: file.size,
          mimeType: resolvedMime,
          bucket: settings.storageBucket,
          publicUrl: uploadRes.publicUrl,
        })
      } catch (r2Err: unknown) {
        const msg = r2Err instanceof Error ? r2Err.message : 'Cloudflare R2 upload error'
        logger.error('media.upload', 'Cloudflare R2 upload failed; aborting DB insert', {
          key,
          filename: finalFilename,
          filesize: file.size,
          mimeType: resolvedMime,
          bucket: settings.storageBucket,
          error: serializeError(r2Err),
        })
        return {
          success: false,
          error: `Cloudflare R2 upload failed: ${msg}`,
        }
      }
    }

    // Save record in PostgreSQL
    try {
      const [inserted] = await db
        .insert(mediaAssets)
        .values({
          folderId: finalFolderId,
          key: uploadRes.key,
          filename: finalFilename,
          publicUrl: uploadRes.publicUrl,
          mimeType: resolvedMime,
          filesize: file.size,
          width,
          height,
          altText: finalAltText,
          fileHash,
        })
        .returning()

      if (inserted) {
        const asset: MediaAssetItem = {
          id: inserted.id,
          folderId: inserted.folderId,
          key: inserted.key,
          filename: inserted.filename,
          publicUrl: uploadRes.publicUrl,
          mimeType: inserted.mimeType,
          filesize: inserted.filesize,
          width: inserted.width,
          height: inserted.height,
          altText: inserted.altText,
          fileHash: inserted.fileHash,
          createdAt: inserted.createdAt ? new Date(inserted.createdAt).toISOString() : new Date().toISOString(),
        }

        try {
          revalidatePath('/admin/media')
        } catch {
          // ignore when invoked from script or outside request
        }
        return { success: true, asset }
      }
    } catch (dbErr) {
      console.warn('[uploadMediaAssetAction] DB insert failed, using memory state:', dbErr)
    }

    // Memory fallback asset
    const newAssetId = memoryAssets.length > 0 ? Math.max(...memoryAssets.map((a) => a.id)) + 1 : 1
    const fallbackAsset: MediaAssetItem = {
      id: newAssetId,
      folderId: finalFolderId,
      key: uploadRes.key,
      filename: finalFilename,
      publicUrl: uploadRes.publicUrl,
      mimeType: resolvedMime,
      filesize: file.size,
      width,
      height,
      altText: finalAltText,
      fileHash,
      createdAt: new Date().toISOString(),
    }
    memoryAssets.unshift(fallbackAsset)

    try {
      revalidatePath('/admin/media')
    } catch {
      // ignore when invoked from script or outside request
    }
    return { success: true, asset: fallbackAsset }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown upload error'
    console.error('[uploadMediaAssetAction] Critical error:', errorMsg)
    return { success: false, error: errorMsg }
  }
}

/**
 * Update Alt Text for an asset
 */
export async function updateAssetAltTextAction(
  assetId: number,
  altText: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdminSession()
    await db
      .update(mediaAssets)
      .set({ altText: altText.trim() || null })
      .where(eq(mediaAssets.id, assetId))

    try {
      revalidatePath('/admin/media')
    } catch {
      // ignore when invoked from script or outside request
    }
    return { success: true }
  } catch (err) {
    console.warn('[updateAssetAltTextAction] DB error, updating memory fallback:', err)
    const match = memoryAssets.find((a) => a.id === assetId)
    if (match) {
      match.altText = altText.trim() || null
    }
    try {
      revalidatePath('/admin/media')
    } catch {
      // ignore when invoked from script or outside request
    }
    return { success: true }
  }
}

/**
 * Delete an asset from Cloudflare R2 and remove from database
 */
export async function deleteMediaAssetAction(
  assetId: number
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdminSession()
    // 1. Get asset key
    let assetKey: string | null = null
    let assetPublicUrl: string | null = null
    try {
      const [existing] = await db
        .select()
        .from(mediaAssets)
        .where(eq(mediaAssets.id, assetId))
        .limit(1)

      if (existing) {
        assetKey = existing.key
        assetPublicUrl = existing.publicUrl
      }
    } catch {
      const mem = memoryAssets.find((a) => a.id === assetId)
      if (mem) {
        assetKey = mem.key
        assetPublicUrl = mem.publicUrl
      }
    }

    // 2. Delete from Cloudflare R2 & Local Disk
    if (assetKey) {
      try {
        const settings = await fetchInternalCampusSettings()
        await deleteFromR2(assetKey, {
          bucket: settings.storageBucket,
          accountId: settings.r2AccountId,
          accessKeyId: settings.r2AccessKeyId,
          secretAccessKey: settings.r2SecretAccessKey,
        })
        const purgeUrls = buildR2DeliveryUrls(
          assetPublicUrl,
          assetKey,
          settings.r2CustomDomain,
          settings.publicEdgeUrl
        )
        await purgeCloudflareCacheUrls(purgeUrls, {
          zoneId: settings.cfZoneId,
          apiToken: settings.cfApiToken,
        })
      } catch (r2Err) {
        console.warn('[deleteFromR2] R2 delete error:', r2Err)
      }
      try {
        const fs = await import('fs/promises')
        const path = await import('path')
        const localPath = path.join(process.cwd(), 'public', 'uploads', assetKey)
        await fs.unlink(localPath)
      } catch {
        // ignore if not local
      }
    }

    // 3. Delete from DB
    try {
      await db.delete(mediaAssets).where(eq(mediaAssets.id, assetId))
    } catch (dbErr) {
      console.warn('[deleteMediaAssetAction] DB delete error, removing from memory:', dbErr)
      memoryAssets = memoryAssets.filter((a) => a.id !== assetId)
    }

    try {
      revalidatePath('/admin/media')
    } catch {
      // ignore when invoked from script or outside request
    }
    return { success: true }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown delete error'
    return { success: false, error: errorMsg }
  }
}

/**
 * Bulk delete multiple media assets from Cloudflare R2 / local storage and remove from database
 */
export async function bulkDeleteMediaAssetsAction(
  assetIds: number[]
): Promise<{ success: boolean; count: number; error?: string }> {
  const session = await getAdminSession()
  if (!session) return { success: false, count: 0, error: 'Unauthorized: Admin authentication required.' }

  if (!assetIds || assetIds.length === 0) {
    return { success: true, count: 0 }
  }

  try {
    let targetAssets: { id: number; key: string; publicUrl: string }[] = []
    try {
      const records = await db
        .select({
          id: mediaAssets.id,
          key: mediaAssets.key,
          publicUrl: mediaAssets.publicUrl,
        })
        .from(mediaAssets)
        .where(inArray(mediaAssets.id, assetIds))
      targetAssets = records
    } catch {
      targetAssets = memoryAssets.filter((a) => assetIds.includes(a.id))
    }

    const fs = await import('fs/promises')
    const path = await import('path')
    const settings = await fetchInternalCampusSettings()
    const purgeUrls: string[] = []

    for (const item of targetAssets) {
      if (item.key) {
        try {
          await deleteFromR2(item.key, {
            bucket: settings.storageBucket,
            accountId: settings.r2AccountId,
            accessKeyId: settings.r2AccessKeyId,
            secretAccessKey: settings.r2SecretAccessKey,
          })
          purgeUrls.push(
            ...buildR2DeliveryUrls(
              item.publicUrl,
              item.key,
              settings.r2CustomDomain,
              settings.publicEdgeUrl
            )
          )
        } catch (r2Err) {
          console.warn('[bulkDeleteMediaAssetsAction] R2 delete error for', item.key, r2Err)
        }
        try {
          const localPath = path.join(process.cwd(), 'public', 'uploads', item.key)
          await fs.unlink(localPath)
        } catch {
          // ignore if not local
        }
      }
    }

    if (purgeUrls.length > 0) {
      await purgeCloudflareCacheUrls(purgeUrls, {
        zoneId: settings.cfZoneId,
        apiToken: settings.cfApiToken,
      })
    }

    try {
      await db.delete(mediaAssets).where(inArray(mediaAssets.id, assetIds))
    } catch (dbErr) {
      console.warn('[bulkDeleteMediaAssetsAction] DB delete error, updating memory fallback:', dbErr)
      memoryAssets = memoryAssets.filter((a) => !assetIds.includes(a.id))
    }

    try {
      revalidatePath('/admin/media')
    } catch {
      // ignore when invoked from script or outside request
    }
    return { success: true, count: targetAssets.length }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown bulk delete error'
    return { success: false, count: 0, error: errorMsg }
  }
}

/**
 * Rename a media folder
 */
export async function renameMediaFolderAction(input: {
  id: number
  name: string
}): Promise<{ success: boolean; folder?: MediaFolderItem; error?: string }> {
  const session = await getAdminSession()
  if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }

  const name = input.name.trim()
  if (!name) {
    return { success: false, error: 'Folder name cannot be empty.' }
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  try {
    const [existing] = await db
      .select()
      .from(mediaFolders)
      .where(eq(mediaFolders.id, input.id))
      .limit(1)

    let computedPath = `/${slug}`
    if (existing?.parentId) {
      const [parent] = await db
        .select()
        .from(mediaFolders)
        .where(eq(mediaFolders.id, existing.parentId))
        .limit(1)
      if (parent) {
        computedPath = `${parent.path.replace(/\/$/, '')}/${slug}`
      }
    }

    const [updated] = await db
      .update(mediaFolders)
      .set({ name, slug, path: computedPath })
      .where(eq(mediaFolders.id, input.id))
      .returning()

    if (updated) {
      const folderItem: MediaFolderItem = {
        id: updated.id,
        name: updated.name,
        slug: updated.slug,
        parentId: updated.parentId,
        path: updated.path,
        assetCount: 0,
        createdAt: updated.createdAt ? new Date(updated.createdAt).toISOString() : new Date().toISOString(),
      }
      try {
      revalidatePath('/admin/media')
    } catch {
      // ignore when invoked from script or outside request
    }
      return { success: true, folder: folderItem }
    }
  } catch (err) {
    console.warn('[renameMediaFolderAction] DB error, updating memory fallback:', err)
  }

  const match = memoryFolders.find((f) => f.id === input.id)
  if (match) {
    match.name = name
    match.slug = slug
    match.path = `/${slug}`
    try {
      revalidatePath('/admin/media')
    } catch {
      // ignore when invoked from script or outside request
    }
    return { success: true, folder: match }
  }

  return { success: false, error: 'Folder not found' }
}

/**
 * Delete a media folder. Safely detaches any associated assets to root/unassigned.
 */
export async function deleteMediaFolderAction(
  folderId: number
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdminSession()
    // 1. Move assets in this folder to unassigned (folderId = null)
    try {
      await db
        .update(mediaAssets)
        .set({ folderId: null })
        .where(eq(mediaAssets.folderId, folderId))
    } catch (assetErr) {
      console.warn('[deleteMediaFolderAction] Detaching assets DB error:', assetErr)
    }

    // 2. Delete the folder row
    try {
      await db.delete(mediaFolders).where(eq(mediaFolders.id, folderId))
    } catch (folderErr) {
      console.warn('[deleteMediaFolderAction] DB delete folder error:', folderErr)
    }

    // Update memory fallback
    memoryAssets.forEach((a) => {
      if (a.folderId === folderId) a.folderId = null
    })
    memoryFolders = memoryFolders.filter((f) => f.id !== folderId)

    try {
      revalidatePath('/admin/media')
    } catch {
      // ignore when invoked from script or outside request
    }
    return { success: true }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown delete folder error'
    return { success: false, error: errorMsg }
  }
}

/**
 * Rename a media asset
 */
export async function renameMediaAssetAction(input: {
  assetId: number
  filename: string
}): Promise<{ success: boolean; asset?: MediaAssetItem; error?: string }> {
  const session = await getAdminSession()
  if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }

  const filename = input.filename.trim()
  if (!filename) {
    return { success: false, error: 'Filename cannot be empty.' }
  }

  try {
    const [updated] = await db
      .update(mediaAssets)
      .set({ filename })
      .where(eq(mediaAssets.id, input.assetId))
      .returning()

    if (updated) {
      const asset: MediaAssetItem = {
        id: updated.id,
        folderId: updated.folderId,
        key: updated.key,
        filename: updated.filename,
        publicUrl: updated.publicUrl,
        mimeType: updated.mimeType,
        filesize: updated.filesize,
        width: updated.width,
        height: updated.height,
        altText: updated.altText,
        fileHash: updated.fileHash,
        createdAt: updated.createdAt ? new Date(updated.createdAt).toISOString() : new Date().toISOString(),
      }
      try {
      revalidatePath('/admin/media')
    } catch {
      // ignore when invoked from script or outside request
    }
      return { success: true, asset }
    }
  } catch (err) {
    console.warn('[renameMediaAssetAction] DB error, updating memory fallback:', err)
  }

  const match = memoryAssets.find((a) => a.id === input.assetId)
  if (match) {
    match.filename = filename
    try {
      revalidatePath('/admin/media')
    } catch {
      // ignore when invoked from script or outside request
    }
    return { success: true, asset: match }
  }

  return { success: false, error: 'Asset not found' }
}

/**
 * Move a media asset to a different folder
 */
export async function moveMediaAssetAction(input: {
  assetId: number
  targetFolderId: number | null
}): Promise<{ success: boolean; asset?: MediaAssetItem; error?: string }> {
  try {
    await requireAdminSession()
    const [updated] = await db
      .update(mediaAssets)
      .set({ folderId: input.targetFolderId })
      .where(eq(mediaAssets.id, input.assetId))
      .returning()

    if (updated) {
      const asset: MediaAssetItem = {
        id: updated.id,
        folderId: updated.folderId,
        key: updated.key,
        filename: updated.filename,
        publicUrl: updated.publicUrl,
        mimeType: updated.mimeType,
        filesize: updated.filesize,
        width: updated.width,
        height: updated.height,
        altText: updated.altText,
        fileHash: updated.fileHash,
        createdAt: updated.createdAt ? new Date(updated.createdAt).toISOString() : new Date().toISOString(),
      }
      try {
      revalidatePath('/admin/media')
    } catch {
      // ignore when invoked from script or outside request
    }
      return { success: true, asset }
    }
  } catch (err) {
    console.warn('[moveMediaAssetAction] DB error, updating memory fallback:', err)
  }

  const match = memoryAssets.find((a) => a.id === input.assetId)
  if (match) {
    match.folderId = input.targetFolderId
    try {
      revalidatePath('/admin/media')
    } catch {
      // ignore when invoked from script or outside request
    }
    return { success: true, asset: match }
  }

  return { success: false, error: 'Asset not found' }
}

/**
 * Bulk move multiple media assets to a destination folder (or bucket root / unassigned if null)
 */
export async function bulkMoveMediaAssetsAction(input: {
  assetIds: number[]
  targetFolderId: number | null
}): Promise<{ success: boolean; count: number; error?: string }> {
  const session = await getAdminSession()
  if (!session) return { success: false, count: 0, error: 'Unauthorized: Admin authentication required.' }

  if (!input.assetIds || input.assetIds.length === 0) {
    return { success: true, count: 0 }
  }

  try {
    try {
      await db
        .update(mediaAssets)
        .set({ folderId: input.targetFolderId })
        .where(inArray(mediaAssets.id, input.assetIds))
    } catch (dbErr) {
      console.warn('[bulkMoveMediaAssetsAction] DB error, updating memory fallback:', dbErr)
      memoryAssets.forEach((a) => {
        if (input.assetIds.includes(a.id)) {
          a.folderId = input.targetFolderId
        }
      })
    }

    try {
      revalidatePath('/admin/media')
    } catch {
      // ignore when invoked from script or outside request
    }
    return { success: true, count: input.assetIds.length }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown bulk move error'
    return { success: false, count: 0, error: errorMsg }
  }
}

/**
 * Synchronize existing images/files in the Cloudflare R2 bucket with the database.
 * If objects already exist in R2 (uploaded via Cloudflare dashboard or pre-existing),
 * this action indexes them into custom_media_assets so they appear immediately in the Media Library.
 */
export async function syncMediaWithR2Action(): Promise<{
  success: boolean
  syncedCount: number
  totalInR2: number
  error?: string
}> {
  try {
    await requireAdminSession()
    const settings = await fetchInternalCampusSettings()
    const listRes = await listR2Objects('', '', {
      bucket: settings.storageBucket,
      accountId: settings.r2AccountId,
      accessKeyId: settings.r2AccessKeyId,
      secretAccessKey: settings.r2SecretAccessKey,
      customDomain: settings.r2CustomDomain,
      publicUrl: settings.publicEdgeUrl,
    })
    const r2Files = listRes.files || []

    let existingAssets: { key: string }[] = []
    try {
      existingAssets = await db.select({ key: mediaAssets.key }).from(mediaAssets)
    } catch {
      existingAssets = memoryAssets.map((a) => ({ key: a.key }))
    }
    const existingKeySet = new Set(existingAssets.map((a) => a.key))

    const folders = await getMediaFolders()

    let newCount = 0

    for (const file of r2Files) {
      if (existingKeySet.has(file.key)) continue

      const ext = file.name.split('.').pop()?.toLowerCase() || ''
      let mimeType = 'application/octet-stream'
      if (['jpg', 'jpeg'].includes(ext)) mimeType = 'image/jpeg'
      else if (ext === 'png') mimeType = 'image/png'
      else if (ext === 'webp') mimeType = 'image/webp'
      else if (ext === 'svg') mimeType = 'image/svg+xml'
      else if (ext === 'gif') mimeType = 'image/gif'
      else if (ext === 'pdf') mimeType = 'application/pdf'
      else if (['mp4', 'm4v'].includes(ext)) mimeType = 'video/mp4'
      else if (ext === 'webm') mimeType = 'video/webm'
      else if (ext === 'mov') mimeType = 'video/quicktime'
      else if (ext === 'mkv') mimeType = 'video/x-matroska'

      // Match folder slug if key has prefix like 'campus-studio/filename.jpg'
      const parts = file.key.split('/')
      let matchedFolderId: number | null = null
      if (parts.length > 1) {
        const folderSlug = parts[0]
        const matched = folders.find((f) => f.slug === folderSlug)
        if (matched) matchedFolderId = matched.id
      }

      const cleanAltText = file.name
        .replace(/\.[^/.]+$/, '')
        .replace(/[-_.]/g, ' ')
        .trim()

      let resolvedFileUrl = file.publicUrl
      if (settings.r2CustomDomain && settings.r2CustomDomain.trim()) {
        const rawDomain = settings.r2CustomDomain.trim().replace(/\/$/, '')
        const domain = rawDomain.startsWith('http') ? rawDomain : `https://${rawDomain}`
        resolvedFileUrl = `${domain}/${file.key}`
      }

      try {
        await db.insert(mediaAssets).values({
          folderId: matchedFolderId,
          key: file.key,
          filename: file.name,
          publicUrl: resolvedFileUrl,
          mimeType,
          filesize: file.size,
          width: null,
          height: null,
          altText: cleanAltText,
        })
        newCount++
      } catch (dbErr) {
        console.warn('[syncMediaWithR2Action] DB insert error, using memory fallback:', dbErr)
        memoryAssets.unshift({
          id: memoryAssets.length + 1,
          folderId: matchedFolderId,
          key: file.key,
          filename: file.name,
          publicUrl: resolvedFileUrl,
          mimeType,
          filesize: file.size,
          width: null,
          height: null,
          altText: cleanAltText,
          createdAt: new Date().toISOString(),
        })
        newCount++
      }
    }

    try {
      revalidatePath('/admin/media')
    } catch {
      // ignore when invoked from script or outside request
    }
    logger.info('media.sync', 'Completed Cloudflare R2 media sync', {
      bucket: settings.storageBucket,
      syncedCount: newCount,
      totalInR2: r2Files.length,
    })
    return {
      success: true,
      syncedCount: newCount,
      totalInR2: r2Files.length,
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to sync with Cloudflare R2'
    logger.error('media.sync', 'Cloudflare R2 media sync failed', {
      error: serializeError(err),
    })
    return { success: false, syncedCount: 0, totalInR2: 0, error: msg }
  }
}

/**
 * Synchronize local files from public/images/ and public/uploads/ into custom_media_assets.
 * When developers drop new images into public/images/ via Git, VS Code, or file explorer,
 * this scans the disk, generates metadata via Sharp, and inserts any missing records into
 * the database under the 'Site Assets' folder (or matching subfolder).
 */
export async function syncLocalMediaAction(): Promise<{
  success: boolean
  syncedCount: number
  totalLocal: number
  error?: string
}> {
  try {
    await requireAdminSession()
    await ensureDatabaseSchema()
    const fs = await import('fs/promises')
    const path = await import('path')

    const folders = await getMediaFolders()
    const campusFolder = folders.find((f) => f.slug === 'campus-studio')
    const facultyFolder = folders.find((f) => f.slug === 'faculty')
    const blogFolder = folders.find((f) => f.slug === 'blog-assets' || f.slug === 'blog')
    const applicantVideosFolder = folders.find((f) => f.slug === 'applicant-videos')
    const siteAssetsFolder = folders.find((f) => f.slug === 'site-assets') || folders[0]
    const siteAssetsFolderId = siteAssetsFolder?.id || null
    const emailFolder = folders.find((f) => f.slug === 'email-assets')
    const emailFolderId = emailFolder?.id || siteAssetsFolderId

    let existingAssets: { key: string; publicUrl: string }[] = []
    try {
      existingAssets = await db
        .select({ key: mediaAssets.key, publicUrl: mediaAssets.publicUrl })
        .from(mediaAssets)
    } catch {
      existingAssets = memoryAssets.map((a) => ({ key: a.key, publicUrl: a.publicUrl }))
    }

    const existingKeySet = new Set(existingAssets.map((a) => a.key))
    const existingUrlSet = new Set(existingAssets.map((a) => a.publicUrl))

    const imagesDir = path.join(process.cwd(), 'public', 'images')
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')

    interface DiscoveredFile {
      absolutePath: string
      key: string
      filename: string
      publicUrl: string
      folderId: number | null
    }

    const discovered: DiscoveredFile[] = []

    // 1. Scan public/images/ recursively (including studio/ and logos/)
    try {
      const scanImagesDirRecursive = async (currentDir: string, relativePath: string = '') => {
        const entries = await fs.readdir(currentDir, { withFileTypes: true })
        for (const entry of entries) {
          if (entry.name.startsWith('.')) continue
          const fullPath = path.join(currentDir, entry.name)
          const relPath = relativePath ? `${relativePath}/${entry.name}` : entry.name
          if (entry.isDirectory()) {
            await scanImagesDirRecursive(fullPath, relPath)
          } else if (entry.isFile()) {
            const ext = path.extname(entry.name).toLowerCase()
            if (!['.jpg', '.jpeg', '.png', '.webp', '.svg', '.gif', '.pdf', '.avif', '.ico', '.mp4', '.mov', '.webm', '.mkv', '.m4v'].includes(ext)) {
              continue
            }
            const key = `local-images/${relPath}`
            const publicUrl = `/images/${relPath}`

            let folderId = siteAssetsFolderId
            if (relPath.startsWith('studio/') || relPath.startsWith('studio\\')) {
              folderId = campusFolder?.id || siteAssetsFolderId
            } else if (relPath.startsWith('blog/') || relPath.startsWith('blog\\')) {
              folderId = blogFolder?.id || siteAssetsFolderId
            } else if (
              entry.name.toLowerCase().includes('portrait') ||
              entry.name.toLowerCase().includes('jitendra') ||
              entry.name.toLowerCase().includes('juily')
            ) {
              folderId = facultyFolder?.id || siteAssetsFolderId
            } else if (relPath.startsWith('logos/') || relPath.startsWith('logos\\')) {
              folderId = siteAssetsFolderId
            }

            discovered.push({
              absolutePath: fullPath,
              key,
              filename: entry.name,
              publicUrl,
              folderId,
            })
          }
        }
      }
      await scanImagesDirRecursive(imagesDir)
    } catch (e) {
      console.warn('[syncLocalMediaAction] public/images scan notice:', e)
    }

    // 2. Scan public/uploads/
    try {
      const scanDirRecursive = async (currentDir: string, relativePath: string = '') => {
        const entries = await fs.readdir(currentDir, { withFileTypes: true })
        for (const entry of entries) {
          if (entry.name.startsWith('.')) continue
          const fullPath = path.join(currentDir, entry.name)
          const relKey = relativePath ? `${relativePath}/${entry.name}` : entry.name
          if (entry.isDirectory()) {
            await scanDirRecursive(fullPath, relKey)
          } else if (entry.isFile()) {
            const ext = path.extname(entry.name).toLowerCase()
            if (!['.jpg', '.jpeg', '.png', '.webp', '.svg', '.gif', '.pdf', '.mp4', '.mov', '.webm', '.mkv', '.m4v'].includes(ext)) {
              continue
            }
            let matchedFolderId = siteAssetsFolderId
            if (relativePath) {
              const matched = folders.find((f) => f.slug === relativePath)
              if (matched) matchedFolderId = matched.id
            } else if (['.mp4', '.mov', '.webm', '.mkv', '.m4v'].includes(ext)) {
              if (applicantVideosFolder) matchedFolderId = applicantVideosFolder.id
            }
            discovered.push({
              absolutePath: fullPath,
              key: relKey,
              filename: entry.name,
              publicUrl: `/uploads/${relKey}`,
              folderId: matchedFolderId,
            })
          }
        }
      }
      await scanDirRecursive(uploadsDir)
    } catch {
      // uploads directory might not exist yet or be empty
    }

    // 3. Scan public/videos/
    try {
      const videosDir = path.join(process.cwd(), 'public', 'videos')
      const scanVideosDirRecursive = async (currentDir: string, relativePath: string = '') => {
        const entries = await fs.readdir(currentDir, { withFileTypes: true })
        for (const entry of entries) {
          if (entry.name.startsWith('.')) continue
          const fullPath = path.join(currentDir, entry.name)
          const relKey = relativePath ? `${relativePath}/${entry.name}` : entry.name
          if (entry.isDirectory()) {
            await scanVideosDirRecursive(fullPath, relKey)
          } else if (entry.isFile()) {
            const ext = path.extname(entry.name).toLowerCase()
            if (!['.mp4', '.mov', '.webm', '.mkv', '.m4v', '.avi', '.jpg', '.jpeg', '.png', '.webp', '.avif'].includes(ext)) {
              continue
            }
            let matchedFolderId = siteAssetsFolderId
            if (relativePath) {
              const matched = folders.find((f) => f.slug === relativePath)
              if (matched) matchedFolderId = matched.id
            } else if (
              entry.name.toLowerCase().includes('applicant') ||
              entry.name.toLowerCase().includes('candidate')
            ) {
              if (applicantVideosFolder) matchedFolderId = applicantVideosFolder.id
            }
            discovered.push({
              absolutePath: fullPath,
              key: `local-videos/${relKey}`,
              filename: entry.name,
              publicUrl: `/videos/${relKey}`,
              folderId: matchedFolderId,
            })
          }
        }
      }
      await scanVideosDirRecursive(videosDir)
    } catch {
      // videos directory might not exist yet or be empty
    }

    // 4. Scan public/email-assets/
    try {
      const emailAssetsDir = path.join(process.cwd(), 'public', 'email-assets')
      const scanEmailDirRecursive = async (currentDir: string, relativePath: string = '') => {
        const entries = await fs.readdir(currentDir, { withFileTypes: true })
        for (const entry of entries) {
          if (entry.name.startsWith('.')) continue
          const fullPath = path.join(currentDir, entry.name)
          const relKey = relativePath ? `${relativePath}/${entry.name}` : entry.name
          if (entry.isDirectory()) {
            await scanEmailDirRecursive(fullPath, relKey)
          } else if (entry.isFile()) {
            const ext = path.extname(entry.name).toLowerCase()
            if (!['.jpg', '.jpeg', '.png', '.webp', '.svg', '.gif', '.ico'].includes(ext)) {
              continue
            }
            discovered.push({
              absolutePath: fullPath,
              key: `email-assets/${relKey}`,
              filename: entry.name,
              publicUrl: `/email-assets/${relKey}`,
              folderId: emailFolderId,
            })
          }
        }
      }
      await scanEmailDirRecursive(emailAssetsDir)
    } catch {
      // email-assets directory might not exist yet or be empty
    }

    let newCount = 0

    for (const item of discovered) {
      if (existingKeySet.has(item.key) || existingUrlSet.has(item.publicUrl)) {
        continue
      }

      const stat = await fs.stat(item.absolutePath).catch(() => null)
      if (!stat) continue

      const ext = path.extname(item.filename).toLowerCase()
      let mimeType = 'application/octet-stream'
      if (['.jpg', '.jpeg'].includes(ext)) mimeType = 'image/jpeg'
      else if (ext === '.png') mimeType = 'image/png'
      else if (ext === '.webp') mimeType = 'image/webp'
      else if (ext === '.svg') mimeType = 'image/svg+xml'
      else if (ext === '.gif') mimeType = 'image/gif'
      else if (ext === '.pdf') mimeType = 'application/pdf'
      else if (ext === '.mp4' || ext === '.m4v') mimeType = 'video/mp4'
      else if (ext === '.mov') mimeType = 'video/quicktime'
      else if (ext === '.webm') mimeType = 'video/webm'
      else if (ext === '.mkv') mimeType = 'video/x-matroska'

      let width: number | null = null
      let height: number | null = null
      if (mimeType.startsWith('image/') && ext !== '.svg') {
        try {
          const meta = await sharp(item.absolutePath).metadata()
          width = meta.width ?? null
          height = meta.height ?? null
        } catch {
          // ignore sharp decode failures
        }
      }

      const cleanAlt = cleanTitleFromFilename(item.filename)

      // Compute SHA-256 content hash
      let fileHash: string | null = null
      try {
        const crypto = await import('crypto')
        const fileBuffer = await fs.readFile(item.absolutePath)
        fileHash = crypto.createHash('sha256').update(fileBuffer).digest('hex')
      } catch (hashErr) {
        console.warn('[syncLocalMediaAction] Hash computation notice:', hashErr)
      }

      try {
        await db.insert(mediaAssets).values({
          folderId: item.folderId,
          key: item.key,
          filename: item.filename,
          publicUrl: item.publicUrl,
          mimeType,
          filesize: stat.size,
          width,
          height,
          altText: cleanAlt,
          fileHash,
        })
        newCount++
      } catch (dbErr) {
        console.warn('[syncLocalMediaAction] DB insert error, using memory fallback:', dbErr)
        memoryAssets.unshift({
          id: memoryAssets.length + 1,
          folderId: item.folderId,
          key: item.key,
          filename: item.filename,
          publicUrl: item.publicUrl,
          mimeType,
          filesize: stat.size,
          width,
          height,
          altText: cleanAlt,
          fileHash,
          createdAt: new Date().toISOString(),
        })
        newCount++
      }
    }

    // Backfill SHA-256 for existing local records that don't have a hash yet
    try {
      const crypto = await import('crypto')
      const assetsWithoutHash = await db
        .select({ id: mediaAssets.id, key: mediaAssets.key, publicUrl: mediaAssets.publicUrl })
        .from(mediaAssets)
        .where(isNull(mediaAssets.fileHash))

      for (const unhashed of assetsWithoutHash) {
        let localCandidate = ''
        if (unhashed.publicUrl.startsWith('/images/')) {
          localCandidate = path.join(process.cwd(), 'public', unhashed.publicUrl)
        } else if (unhashed.publicUrl.startsWith('/uploads/')) {
          localCandidate = path.join(process.cwd(), 'public', unhashed.publicUrl)
        } else if (unhashed.publicUrl.startsWith('/videos/')) {
          localCandidate = path.join(process.cwd(), 'public', unhashed.publicUrl)
        }

        if (localCandidate) {
          try {
            const buf = await fs.readFile(localCandidate)
            const computed = crypto.createHash('sha256').update(buf).digest('hex')
            await db
              .update(mediaAssets)
              .set({ fileHash: computed })
              .where(eq(mediaAssets.id, unhashed.id))
          } catch {
            // Not on local filesystem or unreadable
          }
        }
      }
    } catch (backfillErr) {
      console.warn('[syncLocalMediaAction] Backfill hash notice:', backfillErr)
    }

    try {
      revalidatePath('/admin/media')
    } catch {
      // ignore when invoked from script or outside request
    }
    return {
      success: true,
      syncedCount: newCount,
      totalLocal: discovered.length,
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to scan local folder'
    return { success: false, syncedCount: 0, totalLocal: 0, error: msg }
  }
}

/**
 * Backfill SHA-256 cryptographic content hashes for all media assets that currently lack a fileHash.
 * Reads local files from public/images, public/uploads, or public/videos, computes SHA-256,
 * and updates custom_media_assets.
 */
export async function backfillMediaHashesAction(): Promise<{
  success: boolean
  updatedCount: number
  totalChecked: number
  error?: string
}> {
  try {
    await requireAdminSession()
    const fs = await import('fs/promises')
    const path = await import('path')
    const crypto = await import('crypto')

    const unhashedAssets = await db
      .select({ id: mediaAssets.id, key: mediaAssets.key, publicUrl: mediaAssets.publicUrl })
      .from(mediaAssets)
      .where(isNull(mediaAssets.fileHash))

    let updatedCount = 0

    for (const item of unhashedAssets) {
      let localPath = ''
      if (item.publicUrl.startsWith('/images/')) {
        localPath = path.join(process.cwd(), 'public', item.publicUrl)
      } else if (item.publicUrl.startsWith('/uploads/')) {
        localPath = path.join(process.cwd(), 'public', item.publicUrl)
      } else if (item.publicUrl.startsWith('/videos/')) {
        localPath = path.join(process.cwd(), 'public', item.publicUrl)
      }

      if (localPath) {
        try {
          const buf = await fs.readFile(localPath)
          const hash = crypto.createHash('sha256').update(buf).digest('hex')
          await db
            .update(mediaAssets)
            .set({ fileHash: hash })
            .where(eq(mediaAssets.id, item.id))
          updatedCount++
        } catch {
          // File not present on local disk or unreadable
        }
      }
    }

    return {
      success: true,
      updatedCount,
      totalChecked: unhashedAssets.length,
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to backfill media hashes'
    return { success: false, updatedCount: 0, totalChecked: 0, error: msg }
  }
}



