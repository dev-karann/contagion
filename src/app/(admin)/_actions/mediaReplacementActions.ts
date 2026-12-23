'use server'

import { db } from '@/db'
import {
  mediaAssets,
  blogPosts,
  campusSettings,
  contentBlocks,
} from '@/db/schema'
import { eq, or, ilike, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import sharp from 'sharp'
import { uploadToR2 } from '@/lib/r2'
import {
  buildR2DeliveryUrls,
  hasCloudflarePurgeCredentials,
  purgeCloudflareCacheUrls,
} from '@/lib/cloudflareCache'
import { type MediaAssetItem } from './mediaActions'
import { fetchInternalCampusSettings } from '@/lib/settings/campusSettingsService'
import { getAdminSession } from '@/lib/adminAuth'
import { logger, serializeError } from '@/lib/logger'

export interface DuplicateCheckRequest {
  files: { name: string; size: number; hash?: string }[]
  folderId?: number | null
}

export interface DuplicateMatchItem {
  incomingName: string
  incomingSize: number
  incomingHash?: string
  existingAsset: MediaAssetItem
  matchType: 'exact_hash' | 'same_name_diff_hash' | 'same_name_and_size' | 'exact_name'
}

export interface AssetReferenceItem {
  id: string
  entityType: 'blog' | 'settings' | 'block'
  title: string
  field: string
  detail?: string
}

/**
 * Check if incoming files match existing assets in custom_media_assets
 * by cryptographic SHA-256 hash, filename, or name and size.
 */
export async function checkMediaDuplicatesAction(
  req: DuplicateCheckRequest
): Promise<{ success: boolean; duplicates: DuplicateMatchItem[] }> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, duplicates: [] }

    if (!req.files || req.files.length === 0) {
      return { success: true, duplicates: [] }
    }

    const duplicates: DuplicateMatchItem[] = []

    for (const incoming of req.files) {
      const cleanName = incoming.name.trim()
      let matchedAsset: typeof mediaAssets.$inferSelect | undefined
      let matchType: 'exact_hash' | 'same_name_diff_hash' | 'same_name_and_size' | 'exact_name' = 'exact_name'

      // 1. First priority: Check exact cryptographic SHA-256 content hash
      if (incoming.hash) {
        const [hashMatch] = await db
          .select()
          .from(mediaAssets)
          .where(eq(mediaAssets.fileHash, incoming.hash))
          .limit(1)

        if (hashMatch) {
          matchedAsset = hashMatch
          matchType = 'exact_hash'
        }
      }

      // 2. Second priority: If no direct hash match, check by filename
      if (!matchedAsset) {
        const matchingAssets = await db
          .select()
          .from(mediaAssets)
          .where(ilike(mediaAssets.filename, cleanName))
          .limit(5)

        if (matchingAssets.length > 0) {
          // Prefer match in the same folder if applicable, otherwise first match
          const exactFolderMatch = req.folderId
            ? matchingAssets.find((a) => a.folderId === req.folderId)
            : undefined
          matchedAsset = exactFolderMatch || matchingAssets[0]

          if (incoming.hash && matchedAsset.fileHash && incoming.hash !== matchedAsset.fileHash) {
            matchType = 'same_name_diff_hash'
          } else if (matchedAsset.filesize === incoming.size) {
            matchType = 'same_name_and_size'
          } else {
            matchType = 'exact_name'
          }
        }
      }

      if (matchedAsset) {
        const formattedAsset: MediaAssetItem = {
          id: matchedAsset.id,
          folderId: matchedAsset.folderId,
          key: matchedAsset.key,
          filename: matchedAsset.filename,
          publicUrl: matchedAsset.publicUrl,
          mimeType: matchedAsset.mimeType,
          filesize: matchedAsset.filesize,
          width: matchedAsset.width,
          height: matchedAsset.height,
          altText: matchedAsset.altText,
          fileHash: matchedAsset.fileHash,
          createdAt: matchedAsset.createdAt ? new Date(matchedAsset.createdAt).toISOString() : new Date().toISOString(),
        }

        duplicates.push({
          incomingName: incoming.name,
          incomingSize: incoming.size,
          incomingHash: incoming.hash,
          existingAsset: formattedAsset,
          matchType,
        })
      }
    }

    return { success: true, duplicates }
  } catch (error) {
    console.error('[checkMediaDuplicatesAction] Error querying duplicates:', error)
    return { success: false, duplicates: [] }
  }
}

/**
 * Scan database tables to identify where an asset is referenced (Blog posts, Settings, Content blocks)
 * before replacing or deleting it.
 */
export async function getAssetUsageReferencesAction(
  assetId: number
): Promise<{ success: boolean; references: AssetReferenceItem[] }> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, references: [] }

    const [asset] = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, assetId))
      .limit(1)

    if (!asset) {
      return { success: true, references: [] }
    }

    const references: AssetReferenceItem[] = []
    const key = asset.key
    const filename = asset.filename
    const publicUrl = asset.publicUrl

    // 1. Check Blog Posts (featured image, avatar, content markdown/html)
    try {
      const matchingPosts = await db
        .select({
          id: blogPosts.id,
          title: blogPosts.title,
          slug: blogPosts.slug,
          featuredImage: blogPosts.featuredImage,
          authorAvatarImage: blogPosts.authorAvatarImage,
          contentMarkdown: blogPosts.contentMarkdown,
          contentHtml: blogPosts.contentHtml,
        })
        .from(blogPosts)
        .where(
          or(
            ilike(blogPosts.featuredImage, `%${filename}%`),
            ilike(blogPosts.featuredImage, `%${key}%`),
            ilike(blogPosts.authorAvatarImage, `%${filename}%`),
            sql`POSITION(${filename} in ${blogPosts.contentMarkdown}) > 0`,
            sql`POSITION(${key} in ${blogPosts.contentMarkdown}) > 0`
          )
        )
        .limit(10)

      for (const post of matchingPosts) {
        let fieldName = 'Body Content'
        if (post.featuredImage && (post.featuredImage.includes(filename) || post.featuredImage.includes(key))) {
          fieldName = 'Cover Image'
        } else if (post.authorAvatarImage && post.authorAvatarImage.includes(filename)) {
          fieldName = 'Author Avatar'
        }

        references.push({
          id: `blog-${post.id}`,
          entityType: 'blog',
          title: post.title,
          field: fieldName,
          detail: `/blog/${post.slug}`,
        })
      }
    } catch (blogErr) {
      console.warn('[getAssetUsageReferencesAction] Blog posts scan error:', blogErr)
    }

    // 2. Check Content Blocks (shortcodes, callouts, banners)
    try {
      const matchingBlocks = await db
        .select({
          id: contentBlocks.id,
          name: contentBlocks.name,
          slug: contentBlocks.slug,
          props: contentBlocks.props,
          contentBody: contentBlocks.contentBody,
        })
        .from(contentBlocks)
        .where(
          or(
            sql`POSITION(${filename} in COALESCE(${contentBlocks.contentBody}, '')) > 0`,
            sql`POSITION(${key} in COALESCE(${contentBlocks.contentBody}, '')) > 0`,
            sql`POSITION(${filename} in CAST(${contentBlocks.props} AS text)) > 0`
          )
        )
        .limit(5)

      for (const block of matchingBlocks) {
        references.push({
          id: `block-${block.id}`,
          entityType: 'block',
          title: block.name,
          field: 'Editorial Shortcode Block',
          detail: `[[block:${block.slug}]]`,
        })
      }
    } catch (blockErr) {
      console.warn('[getAssetUsageReferencesAction] Content blocks scan error:', blockErr)
    }

    // 3. Check Campus Settings (Site Logo, Favicon)
    try {
      const [settings] = await db
        .select({
          siteLogo: campusSettings.siteLogo,
          faviconUrl: campusSettings.faviconUrl,
        })
        .from(campusSettings)
        .limit(1)

      if (settings) {
        if (settings.siteLogo && (settings.siteLogo.includes(filename) || settings.siteLogo.includes(key))) {
          references.push({
            id: 'settings-logo',
            entityType: 'settings',
            title: 'Campus Settings',
            field: 'Site Header Logo',
          })
        }
        if (settings.faviconUrl && (settings.faviconUrl.includes(filename) || settings.faviconUrl.includes(key))) {
          references.push({
            id: 'settings-favicon',
            entityType: 'settings',
            title: 'Campus Settings',
            field: 'Browser Favicon',
          })
        }
      }
    } catch (settingsErr) {
      console.warn('[getAssetUsageReferencesAction] Campus settings scan error:', settingsErr)
    }

    return { success: true, references }
  } catch (err) {
    console.error('[getAssetUsageReferencesAction] Error scanning references:', err)
    return { success: false, references: [] }
  }
}

/**
 * Replace an existing media asset in-place:
 * - Overwrites the file on Cloudflare R2 or local filesystem under the exact same storage key
 * - Updates dimensions, filesize, MIME type, and timestamps in custom_media_assets
 * - Preserves existing asset ID, key, and folder path so existing frontend links remain 100% intact
 */
export async function replaceMediaAssetAction(
  formData: FormData
): Promise<{ success: boolean; asset?: MediaAssetItem; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }
    const assetIdRaw = formData.get('assetId')
    const assetId = assetIdRaw ? Number(assetIdRaw) : null
    if (!assetId) {
      return { success: false, error: 'Missing target asset ID' }
    }

    const file = formData.get('file') as File | null
    if (!file || !(file instanceof File) || file.size === 0) {
      return { success: false, error: 'No valid replacement file provided' }
    }

    // 1. Fetch current asset record
    const [existing] = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, assetId))
      .limit(1)

    if (!existing) {
      return { success: false, error: 'Existing asset not found in database' }
    }

    // 2. Validate file type and size
    const ext = (file.name.split('.').pop() || '').toLowerCase()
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

    const MAX_SIZE = isVideo ? 250 * 1024 * 1024 : 50 * 1024 * 1024
    if (file.size > MAX_SIZE) {
      return {
        success: false,
        error: `File size exceeds limit of ${isVideo ? '250MB' : '50MB'}.`,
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

    // 3. Extract dimensions if image (raster formats supported by Sharp)
    let width: number | null = null
    let height: number | null = null
    if (isImage && !file.type.includes('svg') && !ext.includes('svg') && !ext.includes('ico')) {
      try {
        const meta = await sharp(buffer).metadata()
        width = meta.width ?? null
        height = meta.height ?? null
      } catch (dimErr) {
        console.warn('Could not extract replacement image dimensions:', dimErr)
      }
    }

    // 4. Overwrite physical file in target storage
    const targetKey = existing.key
    const settings = await fetchInternalCampusSettings()
    const cleanPublicUrl = existing.publicUrl.split('?')[0]
    const isRemoteHttp = cleanPublicUrl.startsWith('http://') || cleanPublicUrl.startsWith('https://')
    const isLocalAsset =
      !isRemoteHttp &&
      (cleanPublicUrl.startsWith('/') || settings.storageDriver === 'local')

    logger.info('media.replace', 'Replacing existing media asset', {
      assetId,
      key: existing.key,
      incomingFilename: file.name,
      filesize: file.size,
      isLocalAsset,
    })

    if (isLocalAsset) {
      const fs = await import('fs/promises')
      const path = await import('path')

      // 1. Primary write to location matching publicUrl
      const cleanRelPath = cleanPublicUrl.replace(/^\/+/, '')
      const primaryFilePath = path.join(process.cwd(), 'public', cleanRelPath)
      await fs.mkdir(path.dirname(primaryFilePath), { recursive: true })
      await fs.writeFile(primaryFilePath, buffer)

      // 2. Secondary write to public/uploads/targetKey if different
      const uploadsKeyPath = path.join(process.cwd(), 'public', 'uploads', targetKey)
      if (uploadsKeyPath !== primaryFilePath) {
        await fs.mkdir(path.dirname(uploadsKeyPath), { recursive: true })
        await fs.writeFile(uploadsKeyPath, buffer)
      }
    } else {
      // Overwrite in Cloudflare R2
      await uploadToR2(
        targetKey,
        buffer,
        resolvedMime,
        {
          originalFilename: file.name,
          replacedAt: new Date().toISOString(),
          previousFilename: existing.filename,
        },
        {
          bucket: settings.storageBucket,
          accountId: settings.r2AccountId,
          accessKeyId: settings.r2AccessKeyId,
          secretAccessKey: settings.r2SecretAccessKey,
          customDomain: settings.r2CustomDomain,
          publicUrl: settings.publicEdgeUrl,
        },
        'no-cache, max-age=0, must-revalidate'
      )

      const purgeUrls = buildR2DeliveryUrls(
        cleanPublicUrl,
        targetKey,
        settings.r2CustomDomain,
        settings.publicEdgeUrl
      )
      const purgeRes = await purgeCloudflareCacheUrls(purgeUrls, {
        zoneId: settings.cfZoneId,
        apiToken: settings.cfApiToken,
      })
      logger.info('media.replace', 'Completed Cloudflare purge after asset replacement', {
        assetId,
        purged: purgeRes.purged,
        count: purgeRes.count,
        error: purgeRes.error,
      })
    }

    // 5. Compute new SHA-256 cryptographic content hash
    const crypto = await import('crypto')
    const newFileHash = crypto.createHash('sha256').update(buffer).digest('hex')

    // 6. Update database record with clean canonical URL (no query strings or timestamps)
    const [updated] = await db
      .update(mediaAssets)
      .set({
        filesize: file.size,
        mimeType: resolvedMime,
        width,
        height,
        publicUrl: cleanPublicUrl,
        fileHash: newFileHash,
      })
      .where(eq(mediaAssets.id, assetId))
      .returning()

    const updatedAsset: MediaAssetItem = {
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
      revalidatePath('/blog')
    } catch {
      // Ignore if called outside server request
    }

    logger.info('media.replace', 'Replaced media asset successfully', {
      assetId: updated.id,
      key: updated.key,
      publicUrl: updated.publicUrl,
      filesize: updated.filesize,
    })

    return { success: true, asset: updatedAsset }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error during asset replacement'
    logger.error('media.replace', 'Media asset replacement failed', {
      error: serializeError(err),
    })
    return { success: false, error: msg }
  }
}

/**
 * On-demand Cloudflare edge cache purge for a single media asset.
 */
export async function purgeMediaAssetCacheAction(assetId: number): Promise<{
  success: boolean
  purged: boolean
  count: number
  message: string
  error?: string
}> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return {
        success: false,
        purged: false,
        count: 0,
        message: 'Unauthorized: Admin authentication required.',
        error: 'Unauthorized',
      }
    }

    const [asset] = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, assetId))
      .limit(1)

    if (!asset) {
      return {
        success: false,
        purged: false,
        count: 0,
        message: 'Media asset not found.',
        error: 'Asset not found',
      }
    }

    const settings = await fetchInternalCampusSettings()
    const creds = {
      zoneId: settings.cfZoneId,
      apiToken: settings.cfApiToken,
    }

    if (!hasCloudflarePurgeCredentials(creds)) {
      return {
        success: false,
        purged: false,
        count: 0,
        message:
          'Cloudflare Zone ID & Cache Purge API Token are not configured in Settings → Storage.',
        error: 'Cloudflare credentials not configured',
      }
    }

    const purgeUrls = buildR2DeliveryUrls(
      asset.publicUrl,
      asset.key,
      settings.r2CustomDomain,
      settings.publicEdgeUrl
    )

    if (purgeUrls.length === 0) {
      return {
        success: false,
        purged: false,
        count: 0,
        message: 'This asset has no public HTTP/HTTPS CDN URL to purge.',
        error: 'No public CDN URL',
      }
    }

    const res = await purgeCloudflareCacheUrls(purgeUrls, creds)
    if (!res.purged) {
      return {
        success: false,
        purged: false,
        count: res.count,
        message: res.error
          ? `Cloudflare purge failed: ${res.error}`
          : 'Cloudflare purge did not complete.',
        error: res.error || 'Purge failed',
      }
    }

    logger.info('media.purge', 'Purged Cloudflare cache for media asset', {
      assetId: asset.id,
      adminId: session.id,
      count: res.count,
      urls: purgeUrls,
    })

    return {
      success: true,
      purged: true,
      count: res.count,
      message: `Purged ${res.count} CDN URL${res.count === 1 ? '' : 's'} on Cloudflare!`,
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to purge Cloudflare cache'
    logger.error('media.purge', 'Error purging media asset cache', {
      assetId,
      error: serializeError(err),
    })
    return {
      success: false,
      purged: false,
      count: 0,
      message: msg,
      error: msg,
    }
  }
}
