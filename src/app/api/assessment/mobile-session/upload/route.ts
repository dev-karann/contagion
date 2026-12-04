import { NextRequest, NextResponse } from 'next/server'
import { eq, desc } from 'drizzle-orm'
import { db } from '@/db'
import { assessmentMobileSessions, students, studentAssessments } from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { saveApplicantVideo } from '@/lib/storage/videoStorage'

export const dynamic = 'force-dynamic'

/**
 * POST /api/assessment/mobile-session/upload
 * Handles video clip submitted from phone/tablet via QR hand-off.
 */
export async function POST(request: NextRequest) {
  try {
    await ensureDatabaseSchema()
    const formData = await request.formData()
    const token = formData.get('token') as string
    const videoFile = formData.get('video') as File | null
    const durationSeconds = parseInt((formData.get('seconds') as string) || '0', 10)

    if (!token || !videoFile) {
      return NextResponse.json(
        { success: false, error: 'Token and video file are required.' },
        { status: 400 }
      )
    }

    const [session] = await db
      .select()
      .from(assessmentMobileSessions)
      .where(eq(assessmentMobileSessions.sessionToken, token))
      .limit(1)

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Invalid or expired session token.' },
        { status: 404 }
      )
    }

    if (new Date() > new Date(session.expiresAt)) {
      return NextResponse.json(
        { success: false, error: 'Session expired. Please re-scan QR code on desktop.' },
        { status: 410 }
      )
    }

    const bytes = await videoFile.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const saveResult = await saveApplicantVideo({
      fileBuffer: buffer,
      originalFilename: videoFile.name || 'mobile_recording.mp4',
      mimeType: videoFile.type || 'video/mp4',
      studentId: session.studentId,
    })

    if (!saveResult.success) {
      return NextResponse.json(
        { success: false, error: saveResult.error || 'Failed to process video.' },
        { status: 500 }
      )
    }

    // Update mobile session to completed
    await db
      .update(assessmentMobileSessions)
      .set({
        status: 'completed',
        videoPublicUrl: saveResult.publicUrl,
        videoStorageKey: saveResult.storageKey,
        videoSeconds: durationSeconds || 60,
        videoFilesize: saveResult.filesize,
        updatedAt: new Date(),
      })
      .where(eq(assessmentMobileSessions.id, session.id))

    // Persist directly to student record
    try {
      const [candidate] = await db
        .select()
        .from(students)
        .where(eq(students.id, session.studentId))
        .limit(1)

      if (candidate) {
        const currentProgress = candidate.assessmentProgress as {
          step?: number
          answers?: Record<string, any>
          route?: { track: string; level: string; senior: boolean } | null
          picked?: string[] | null
          startedAt?: number
          videoData?: { secs: number; url?: string; isMobile?: boolean } | null
        } | null

        await db
          .update(students)
          .set({
            speakingTaskUrl: saveResult.publicUrl,
            speakingTaskStatus: 'submitted',
            speakingTaskNotes: `Uploaded via mobile hand-off (${durationSeconds || 60}s)`,
            assessmentProgress: {
              step: Math.max(currentProgress?.step ?? 0, 14),
              answers: {
                ...(currentProgress?.answers || {}),
                [session.questionKey || 'v_video']: saveResult.publicUrl,
              },
              route: currentProgress?.route ?? null,
              picked: currentProgress?.picked ?? null,
              startedAt: currentProgress?.startedAt ?? Date.now(),
              videoData: {
                url: saveResult.publicUrl,
                secs: durationSeconds || 60,
                isMobile: true,
              },
              lastSavedAt: new Date().toISOString(),
            },
            updatedAt: new Date(),
          })
          .where(eq(students.id, session.studentId))

        // Also sync to latest studentAssessments record if one exists
        const [latestAssessment] = await db
          .select()
          .from(studentAssessments)
          .where(eq(studentAssessments.studentId, session.studentId))
          .orderBy(desc(studentAssessments.id))
          .limit(1)

        if (latestAssessment) {
          const updatedAnswers = Array.isArray(latestAssessment.answers)
            ? latestAssessment.answers.map((item: any) => {
                if (
                  item.section === 'Speaking' ||
                  item.key === (session.questionKey || 'speaking_task') ||
                  item.key === 'v_video' ||
                  item.key === 'video_interview' ||
                  String(item.answer || '').startsWith('recorded:')
                ) {
                  return { ...item, answer: `recorded:${durationSeconds || 60}s` }
                }
                return item
              })
            : latestAssessment.answers

          await db
            .update(studentAssessments)
            .set({
              videoPublicUrl: saveResult.publicUrl,
              videoStorageKey: saveResult.storageKey,
              videoSeconds: durationSeconds || 60,
              videoFilesize: saveResult.filesize,
              videoMimeType: videoFile.type || 'video/mp4',
              answers: updatedAnswers,
            })
            .where(eq(studentAssessments.id, latestAssessment.id))
        }
      }
    } catch (saveErr) {
      console.error('[API Mobile Upload] Failed to sync to candidate profile:', saveErr)
    }

    return NextResponse.json({
      success: true,
      publicUrl: saveResult.publicUrl,
      seconds: durationSeconds || 60,
    })
  } catch (error: unknown) {
    console.error('[API Mobile Upload] Error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error while saving mobile video.' },
      { status: 500 }
    )
  }
}
