import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedStudent } from '@/app/(frontend)/_actions/studentAuth'
import { saveApplicantVideo } from '@/lib/storage/videoStorage'
import { ensureDatabaseSchema } from '@/db/autoMigrate'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

/**
 * Dedicated API route for direct multipart video upload.
 * Avoids Next.js Server Action body size limits and connection resets.
 */
export async function POST(request: NextRequest) {
  try {
    await ensureDatabaseSchema()
    const student = await getAuthenticatedStudent()
    if (!student) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const videoFile = formData.get('video') as File | null

    if (!videoFile) {
      return NextResponse.json({ success: false, error: 'No video file provided' }, { status: 400 })
    }

    const bytes = await videoFile.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const res = await saveApplicantVideo({
      fileBuffer: buffer,
      originalFilename: videoFile.name || 'applicant_video.webm',
      mimeType: videoFile.type || 'video/webm',
      studentId: student.id,
    })

    if (!res.success) {
      return NextResponse.json(
        { success: false, error: res.error || 'Failed to save video to cloud or local storage', canDownloadLocally: true },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      publicUrl: res.publicUrl,
      storageKey: res.storageKey,
      filesize: res.filesize,
      mimeType: res.mimeType,
    })
  } catch (err: unknown) {
    console.error('[API upload-video POST] Error:', err)
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Server error uploading video' },
      { status: 500 }
    )
  }
}
