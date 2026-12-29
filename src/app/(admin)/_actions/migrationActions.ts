'use server'

import fs from 'fs/promises'
import path from 'path'
import { eq, or, ilike, sql } from 'drizzle-orm'
import { db } from '@/db'
import { mediaAssets, mediaFolders, blogPosts } from '@/db/schema'
import { uploadToR2, listR2Objects, getS3Client, R2_BUCKET, R2_PUBLIC_URL, type StorageCredentials } from '@/lib/r2'
import { GetObjectCommand } from '@aws-sdk/client-s3'
import { fetchInternalCampusSettings } from '@/lib/settings/campusSettingsService'
import { getAdminSession, requireAdminSession } from '@/lib/adminAuth'
import { cleanTitleFromFilename } from '@/lib/mediaUtils'
import { revalidatePath } from 'next/cache'
import sharp from 'sharp'
import { getSiteBaseUrl } from '@/lib/seo/siteUrl'

export interface MigrationStats {
  local: {
    totalCount: number
    totalBytes: number
    sampleFiles: string[]
  }
  r2: {
    totalCount: number
    totalBytes: number
    bucket: string
    sampleFiles: string[]
  }
  database: {
    totalAssets: number
    r2UrlCount: number
    localUrlCount: number
  }
  activeDriver: 'r2' | 'local'
}

export interface MigrationItemResult {
  filename: string
  key: string
  url: string
  size: number
  status: 'transferred' | 'skipped' | 'failed'
  error?: string
}

export interface MigrationExecutionResult {
  success: boolean
  direction: 'local-to-r2' | 'r2-to-local'
  transferredCount: number
  skippedCount: number
  failedCount: number
  items: MigrationItemResult[]
  message: string
}

function buildR2Creds(
  settings: Awaited<ReturnType<typeof fetchInternalCampusSettings>>
): StorageCredentials {
  return {
    bucket: settings.storageBucket?.trim() || undefined,
    accountId: settings.r2AccountId?.trim() || undefined,
    accessKeyId: settings.r2AccessKeyId?.trim() || undefined,
    secretAccessKey: settings.r2SecretAccessKey?.trim() || undefined,
    customDomain: settings.r2CustomDomain?.trim() || undefined,
    publicUrl: settings.publicEdgeUrl?.trim() || undefined,
  }
}

/**
 * Fetch current migration statistics comparing local disk, R2 bucket, and PostgreSQL database.
 */
export async function getMigrationStatsAction(): Promise<MigrationStats> {
  await requireAdminSession()
  const settings = await fetchInternalCampusSettings()
  const activeDriver = (settings.storageDriver as 'r2' | 'local') || 'r2'

  // 1. Scan Local Storage Recursively (Images, Uploads, Videos)
  let localFiles: string[] = []
  let localBytes = 0

  const scanDirectoryRecursive = async (dirPath: string, relativePrefix: string) => {
    try {
      const entries = await fs.readdir(dirPath, { withFileTypes: true })
      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name)
        const relPath = path.join(relativePrefix, entry.name).replace(/\\/g, '/')
        if (entry.isDirectory()) {
          await scanDirectoryRecursive(fullPath, relPath)
        } else {
          try {
            const stat = await fs.stat(fullPath)
            localFiles.push(relPath)
            localBytes += stat.size
          } catch {}
        }
      }
    } catch {}
  }

  await scanDirectoryRecursive(path.join(process.cwd(), 'public', 'images'), 'images')
  await scanDirectoryRecursive(path.join(process.cwd(), 'public', 'uploads'), 'uploads')
  await scanDirectoryRecursive(path.join(process.cwd(), 'public', 'videos'), 'videos')
  await scanDirectoryRecursive(path.join(process.cwd(), 'public', 'email-assets'), 'email-assets')

  // 2. Query Cloudflare R2
  const creds = buildR2Creds(settings)
  let r2Count = 0
  let r2Bytes = 0
  let r2Samples: string[] = []
  try {
    const r2List = await listR2Objects('', '', creds)
    r2Count = r2List.files.length
    r2Bytes = r2List.files.reduce((acc, f) => acc + (f.size || 0), 0)
    r2Samples = r2List.files.slice(0, 5).map((f) => f.name)
  } catch (r2Err) {
    console.warn('[getMigrationStatsAction] R2 list error:', r2Err)
  }

  // 3. Query PostgreSQL
  let totalAssets = 0
  let r2UrlCount = 0
  let localUrlCount = 0
  try {
    const rows = await db.select().from(mediaAssets)
    totalAssets = rows.length
    r2UrlCount = rows.filter((r) => r.publicUrl && r.publicUrl.startsWith('http')).length
    localUrlCount = rows.filter((r) => r.publicUrl && r.publicUrl.startsWith('/')).length
  } catch {}

  return {
    local: {
      totalCount: localFiles.length,
      totalBytes: localBytes,
      sampleFiles: localFiles.slice(0, 5),
    },
    r2: {
      totalCount: r2Count,
      totalBytes: r2Bytes,
      bucket: settings.storageBucket?.trim() || R2_BUCKET || 'contagion-media',
      sampleFiles: r2Samples,
    },
    database: {
      totalAssets,
      r2UrlCount,
      localUrlCount,
    },
    activeDriver,
  }
}

/**
 * Migrate local static/uploaded images to Cloudflare R2.
 * Supports limit parameter for safe progressive testing (e.g. limit: 3).
 */
export async function migrateLocalToR2Action(params: {
  limit?: number
  folderSlug?: string
}): Promise<MigrationExecutionResult> {
  const session = await getAdminSession()
  if (!session) {
    return {
      success: false,
      direction: 'local-to-r2',
      transferredCount: 0,
      skippedCount: 0,
      failedCount: 0,
      items: [],
      message: 'Unauthorized: Admin authentication required.',
    }
  }
  const limit = params.limit && params.limit > 0 ? params.limit : 5
  const settings = await fetchInternalCampusSettings()
  const creds = buildR2Creds(settings)
  let cdnBase = settings.r2CustomDomain?.trim() || settings.publicEdgeUrl?.trim() || R2_PUBLIC_URL || ''
  if (cdnBase && !cdnBase.startsWith('http://') && !cdnBase.startsWith('https://')) {
    cdnBase = `https://${cdnBase}`
  }

  const results: MigrationItemResult[] = []
  let transferredCount = 0
  let skippedCount = 0
  let failedCount = 0

  try {
    // 1. Find local candidate assets from database that have local URLs (/images/ or /uploads/)
    const localDbAssets = await db
      .select()
      .from(mediaAssets)
      .where(
        or(
          ilike(mediaAssets.publicUrl, '/images/%'),
          ilike(mediaAssets.publicUrl, '/uploads/%'),
          ilike(mediaAssets.publicUrl, '/videos/%'),
          ilike(mediaAssets.publicUrl, '/email-assets/%')
        )
      )
      .limit(limit)

    // If database didn't have enough local records, read directly from public/images
    const assetsToMigrate: Array<{
      id?: number
      filename: string
      key: string
      localPath: string
      cleanPath: string
      folderId?: number | null
      mimeType: string
    }> = []

    for (const record of localDbAssets) {
      const cleanPath = decodeURIComponent(record.publicUrl.replace(/^\//, ''))
      const fullPath = path.join(process.cwd(), 'public', cleanPath)
      const sanitizedKey =
        record.key.startsWith('local-images/') || record.key.startsWith('local-videos/')
          ? `site-assets/${record.filename.replace(/[^a-zA-Z0-9._-]/g, '_')}`
          : record.key.startsWith('email-assets/')
          ? `email-assets/${record.filename.replace(/[^a-zA-Z0-9._-]/g, '_')}`
          : record.key.replace(/\s+/g, '_')

      assetsToMigrate.push({
        id: record.id,
        filename: record.filename,
        key: sanitizedKey,
        localPath: fullPath,
        cleanPath,
        folderId: record.folderId,
        mimeType: record.mimeType,
      })
    }

    // Fallback to local files on disk if DB had 0 local items
    if (assetsToMigrate.length === 0) {
      const imagesDir = path.join(process.cwd(), 'public', 'images')
      try {
        const diskFiles = await fs.readdir(imagesDir)
        for (const fname of diskFiles.slice(0, limit)) {
          const fullPath = path.join(imagesDir, fname)
          const ext = path.extname(fname).toLowerCase()
          let mime = 'image/jpeg'
          if (ext === '.png') mime = 'image/png'
          else if (ext === '.webp') mime = 'image/webp'
          else if (ext === '.svg') mime = 'image/svg+xml'

          assetsToMigrate.push({
            filename: fname,
            key: `site-assets/${fname.replace(/[^a-zA-Z0-9._-]/g, '_')}`,
            localPath: fullPath,
            cleanPath: `images/${fname}`,
            folderId: 8, // site-assets folder
            mimeType: mime,
          })
        }
      } catch {}
    }

    // 2. Perform upload to Cloudflare R2 for each candidate
    for (const item of assetsToMigrate) {
      try {
        let fileBuffer: Buffer
        let fileSize = 0

        try {
          fileBuffer = await fs.readFile(item.localPath)
          const stat = await fs.stat(item.localPath)
          fileSize = stat.size
        } catch (fsErr) {
          // Fallback: If running inside Docker/Vercel where /public is not on the serverless node filesystem,
          // fetch the file over HTTP from the live site origin
          const siteBase = getSiteBaseUrl()
          const relativeUrl = item.cleanPath || `images/${item.filename}`
          const fetchUrl = `${siteBase}/${relativeUrl.split('/').map(encodeURIComponent).join('/')}`

          try {
            const fetchRes = await fetch(fetchUrl)
            if (!fetchRes.ok) {
              throw new Error(`File not found on disk (${item.localPath}) and fetch failed (${fetchRes.status} from ${fetchUrl})`)
            }
            const arrayBuf = await fetchRes.arrayBuffer()
            fileBuffer = Buffer.from(arrayBuf)
            fileSize = fileBuffer.length
          } catch (fetchErr) {
            throw new Error(`Asset not accessible on disk or via network: ${fetchErr instanceof Error ? fetchErr.message : String(fetchErr)}`)
          }
        }

        // Read dimensions via sharp if image
        let width: number | null = null
        let height: number | null = null
        if (item.mimeType.startsWith('image/') && !item.mimeType.includes('svg')) {
          try {
            const meta = await sharp(fileBuffer).metadata()
            width = meta.width ?? null
            height = meta.height ?? null
          } catch {}
        }

        // Upload to R2
        const uploadRes = await uploadToR2(
          item.key,
          fileBuffer,
          item.mimeType,
          {
            originalFilename: item.filename,
            migratedFrom: 'local-disk',
            migratedAt: new Date().toISOString(),
          },
          creds
        )

        // Determine final public CDN delivery URL
        const finalUrl = cdnBase
          ? `${cdnBase.replace(/\/$/, '')}/${uploadRes.key}`
          : uploadRes.publicUrl

        // Check if another row already holds this key to eliminate duplicates safely
        const existingKeyRows = await db
          .select({ id: mediaAssets.id })
          .from(mediaAssets)
          .where(eq(mediaAssets.key, uploadRes.key))
          .limit(1)

        if (existingKeyRows.length > 0 && item.id && existingKeyRows[0].id !== item.id) {
          // Another record already has this CDN key; cleanly purge the stale local duplicate row
          await db.delete(mediaAssets).where(eq(mediaAssets.id, item.id))
        } else if (item.id) {
          await db
            .update(mediaAssets)
            .set({
              key: uploadRes.key,
              publicUrl: finalUrl,
              width: width ?? undefined,
              height: height ?? undefined,
              createdAt: new Date(),
            })
            .where(eq(mediaAssets.id, item.id))
        } else if (existingKeyRows.length === 0) {
          const alt = cleanTitleFromFilename(item.filename)
          await db
            .insert(mediaAssets)
            .values({
              folderId: item.folderId ?? null,
              key: uploadRes.key,
              filename: item.filename,
              publicUrl: finalUrl,
              mimeType: item.mimeType,
              filesize: fileSize,
              width,
              height,
              altText: alt,
            })
            .onConflictDoNothing()
        }

        // Automatically update any blog posts and email templates using this local asset
        const possibleOldUrls = [
          `/images/${item.filename}`,
          `/uploads/${item.key}`,
          `/uploads/${item.filename}`,
          `/${item.filename}`,
          `https://studioincubator.com/uploads/${item.key}`,
          `https://studioincubator.com/uploads/${item.filename}`,
          `https://studioincubator.com/images/${item.filename}`,
        ]
        for (const oldUrl of possibleOldUrls) {
          try {
            await db
              .update(blogPosts)
              .set({ featuredImage: finalUrl })
              .where(eq(blogPosts.featuredImage, oldUrl))
            await db
              .update(blogPosts)
              .set({ ogImage: finalUrl })
              .where(eq(blogPosts.ogImage, oldUrl))
          } catch (updateErr) {
            console.warn('[migrateLocalToR2Action] Could not cascade blog update:', updateErr)
          }

          // Cascade update email templates (journey triggers)
          try {
            await db.execute(sql`
              UPDATE custom_journey_triggers
              SET html_content = REPLACE(html_content, ${oldUrl}, ${finalUrl})
              WHERE html_content LIKE ${'%' + oldUrl + '%'}
            `)
          } catch (triggerErr) {
            console.warn('[migrateLocalToR2Action] Could not cascade email trigger update:', triggerErr)
          }
        }

        results.push({
          filename: item.filename,
          key: uploadRes.key,
          url: finalUrl,
          size: fileSize,
          status: 'transferred',
        })
        transferredCount++
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Unknown upload error'
        console.error(`[migrateLocalToR2Action] Error migrating ${item.filename}:`, msg)
        results.push({
          filename: item.filename,
          key: item.key,
          url: '',
          size: 0,
          status: 'failed',
          error: msg,
        })
        failedCount++
      }
    }

    try {
      revalidatePath('/admin/media')
      revalidatePath('/admin/settings')
      revalidatePath('/admin/blogs')
      revalidatePath('/blog')
      revalidatePath('/')
    } catch {}

    return {
      success: transferredCount > 0,
      direction: 'local-to-r2',
      transferredCount,
      skippedCount,
      failedCount,
      items: results,
      message: `Successfully migrated ${transferredCount} image(s) from Local storage to Cloudflare R2!`,
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Migration routine failed'
    return {
      success: false,
      direction: 'local-to-r2',
      transferredCount,
      skippedCount,
      failedCount,
      items: results,
      message: msg,
    }
  }
}

/**
 * Reverse migrate Cloudflare R2 assets to the local server disk (/public/uploads).
 * Supports limit parameter for progressive testing.
 */
export async function migrateR2ToLocalAction(params: {
  limit?: number
}): Promise<MigrationExecutionResult> {
  const session = await getAdminSession()
  if (!session) {
    return {
      success: false,
      direction: 'r2-to-local',
      transferredCount: 0,
      skippedCount: 0,
      failedCount: 0,
      items: [],
      message: 'Unauthorized: Admin authentication required.',
    }
  }
  const limit = params.limit && params.limit > 0 ? params.limit : 5
  const results: MigrationItemResult[] = []
  let transferredCount = 0
  let skippedCount = 0
  let failedCount = 0

  try {
    const settings = await fetchInternalCampusSettings()
    const creds = buildR2Creds(settings)
    const { client, bucket } = getS3Client(creds)

    // 1. List objects from Cloudflare R2 bucket
    const r2Objects = await listR2Objects('', '', creds)
    const candidates = r2Objects.files.slice(0, limit)

    if (candidates.length === 0) {
      return {
        success: true,
        direction: 'r2-to-local',
        transferredCount: 0,
        skippedCount: 0,
        failedCount: 0,
        items: [],
        message: 'No files found in Cloudflare R2 bucket to download.',
      }
    }

    // 2. Download each object and write to /public/uploads
    for (const obj of candidates) {
      try {
        const getCmd = new GetObjectCommand({
          Bucket: bucket,
          Key: obj.key,
        })
        const res = await client.send(getCmd)
        const bytes = await res.Body?.transformToByteArray()
        if (!bytes) {
          throw new Error('Received empty body from Cloudflare R2')
        }

        const buffer = Buffer.from(bytes)

        // Write to public/uploads directory preserving virtual key folder structure
        const targetFilePath = path.join(process.cwd(), 'public', 'uploads', obj.key)
        await fs.mkdir(path.dirname(targetFilePath), { recursive: true })
        await fs.writeFile(targetFilePath, buffer)

        const localPublicUrl = `/uploads/${obj.key}`

        // Update database record to point to local path
        await db
          .update(mediaAssets)
          .set({
            publicUrl: localPublicUrl,
          })
          .where(eq(mediaAssets.key, obj.key))

        results.push({
          filename: obj.name,
          key: obj.key,
          url: localPublicUrl,
          size: obj.size,
          status: 'transferred',
        })
        transferredCount++
      } catch (dlErr: unknown) {
        const msg = dlErr instanceof Error ? dlErr.message : 'Download failed'
        results.push({
          filename: obj.name,
          key: obj.key,
          url: '',
          size: obj.size,
          status: 'failed',
          error: msg,
        })
        failedCount++
      }
    }

    try {
      revalidatePath('/admin/media')
      revalidatePath('/admin/settings')
      revalidatePath('/admin/blogs')
      revalidatePath('/blog')
      revalidatePath('/')
    } catch {}

    return {
      success: transferredCount > 0,
      direction: 'r2-to-local',
      transferredCount,
      skippedCount,
      failedCount,
      items: results,
      message: `Successfully downloaded ${transferredCount} asset(s) from Cloudflare R2 to local /public/uploads!`,
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Reverse migration failed'
    return {
      success: false,
      direction: 'r2-to-local',
      transferredCount,
      skippedCount,
      failedCount,
      items: results,
      message: msg,
    }
  }
}
