import fs from 'fs/promises'
import path from 'path'
import { db } from '@/db'
import { mediaAssets, mediaFolders } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { uploadToR2 } from '@/lib/r2'
import { fetchInternalCampusSettings } from '@/lib/settings/campusSettingsService'
import { dispatchStudentJourneyEvent } from '@/lib/events/journeyDispatcher'

export interface SaveVideoResult {
  success: boolean
  publicUrl?: string
  storageKey?: string
  filesize?: number
  mimeType?: string
  error?: string
  canDownloadLocally?: boolean
}

/**
 * Stores applicant video locally first in temp, then transfers to R2 or permanent local storage,
 * and automatically registers the asset in the Media Library under 'Applicant Videos' folder.
 */
export async function saveApplicantVideo({
  fileBuffer,
  originalFilename,
  mimeType,
  studentId,
}: {
  fileBuffer: Buffer
  originalFilename: string
  mimeType: string
  studentId: number
}): Promise<SaveVideoResult> {
  try {
    const tempDir = path.join(process.cwd(), 'public', 'uploads', 'temp')
    await fs.mkdir(tempDir, { recursive: true })

    const ext = path.extname(originalFilename) || (mimeType.includes('mp4') ? '.mp4' : '.webm')
    const sanitizedBase = path.basename(originalFilename, ext).replace(/[^a-zA-Z0-9_-]/g, '_')
    const uniqueFilename = `student_${studentId}_${Date.now()}_${sanitizedBase}${ext}`

    // 1. Write to local temp first
    const tempFilePath = path.join(tempDir, uniqueFilename)
    await fs.writeFile(tempFilePath, fileBuffer)

    // 2. Locate or create 'Applicant Videos' folder in media library
    let folderId: number | null = null
    try {
      const [existingFolder] = await db
        .select()
        .from(mediaFolders)
        .where(eq(mediaFolders.slug, 'applicant-videos'))
        .limit(1)

      if (existingFolder) {
        folderId = existingFolder.id
      } else {
        const [newFolder] = await db
          .insert(mediaFolders)
          .values({
            name: 'Applicant Videos',
            slug: 'applicant-videos',
            path: '/applicant-videos',
          })
          .returning()
        if (newFolder) folderId = newFolder.id
      }
    } catch (folderErr) {
      console.warn('[saveApplicantVideo] Folder lookup error, using null folderId:', folderErr)
    }

    // 3. Storage transfer (R2 or Local)
    const settings = await fetchInternalCampusSettings()
    const targetDriver = settings.storageDriver || 'r2'
    const key = `applicant-videos/${uniqueFilename}`
    let publicUrl = `/uploads/${key}`

    if (targetDriver === 'local') {
      const permDir = path.join(process.cwd(), 'public', 'uploads', 'applicant-videos')
      await fs.mkdir(permDir, { recursive: true })
      const permFilePath = path.join(permDir, uniqueFilename)
      await fs.copyFile(tempFilePath, permFilePath)
      publicUrl = `/uploads/applicant-videos/${uniqueFilename}`
    } else {
      // Cloudflare R2 Upload
      try {
        const uploadRes = await uploadToR2(
          key,
          fileBuffer,
          mimeType,
          {
            studentId: String(studentId),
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
        publicUrl = uploadRes.publicUrl
        if (settings.r2CustomDomain && settings.r2CustomDomain.trim()) {
          const rawDomain = settings.r2CustomDomain.trim().replace(/\/$/, '')
          const domain = rawDomain.startsWith('http') ? rawDomain : `https://${rawDomain}`
          publicUrl = `${domain}/${key}`
        }
      } catch (r2Err) {
        console.warn('[saveApplicantVideo] R2 upload failed, preserving local copy:', r2Err)
        const permDir = path.join(process.cwd(), 'public', 'uploads', 'applicant-videos')
        await fs.mkdir(permDir, { recursive: true })
        await fs.copyFile(tempFilePath, path.join(permDir, uniqueFilename))
        publicUrl = `/uploads/applicant-videos/${uniqueFilename}`
      }
    }

    // 4. Register in custom_media_assets
    try {
      await db.insert(mediaAssets).values({
        folderId,
        key,
        filename: uniqueFilename,
        publicUrl,
        mimeType: mimeType || 'video/webm',
        filesize: fileBuffer.length,
        altText: `Assessment video response for applicant #${studentId}`,
      })
    } catch (dbErr) {
      console.warn('[saveApplicantVideo] Media asset record error:', dbErr)
    }

    // 5. Clean up temp file safely in background
    fs.unlink(tempFilePath).catch(() => {})

    return {
      success: true,
      publicUrl,
      storageKey: key,
      filesize: fileBuffer.length,
      mimeType,
    }
  } catch (err: unknown) {
    console.error('[saveApplicantVideo] Failed to save video:', err)

    // Trigger video_upload_error event
    dispatchStudentJourneyEvent({
      event: 'video_upload_error',
      studentId,
      metadata: { error: err instanceof Error ? err.message : 'Video processing failed' },
    }).catch(console.error)

    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to process and store video',
      canDownloadLocally: true,
    }
  }
}
