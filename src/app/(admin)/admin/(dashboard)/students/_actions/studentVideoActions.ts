'use server'

import crypto from 'crypto'
import { eq, desc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from '@/db'
import {
  students,
  studentAssessments,
  assessmentMobileSessions,
  studentActivities,
} from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { sendOutboundEmail } from '@/lib/email/emailDispatcher'
import { getAdminSession } from '@/lib/adminAuth'

export interface ResetSpeakingVideoParams {
  studentId: number
  sendEmail?: boolean
  customNote?: string
}

export interface ResetSpeakingVideoResult {
  success: boolean
  recordUrl?: string
  token?: string
  error?: string
  message?: string
}

/**
 * Reset candidate speaking video response and allow re-recording.
 * Clears prior video metadata, creates a fresh 7-day mobile session token,
 * and optionally dispatches an invitation email with the dedicated record link.
 */
export async function resetSpeakingVideoAction({
  studentId,
  sendEmail = true,
  customNote,
}: ResetSpeakingVideoParams): Promise<ResetSpeakingVideoResult> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }

    await ensureDatabaseSchema()

    // 1. Fetch student
    const [existing] = await db
      .select()
      .from(students)
      .where(eq(students.id, studentId))
      .limit(1)

    if (!existing) {
      return { success: false, error: 'Student record not found.' }
    }

    // 2. Clear speaking task fields on student
    const currentProgress = existing.assessmentProgress as {
      step: number
      answers: Record<string, any>
      route: { track: string; level: string; senior: boolean } | null
      picked: string[] | null
      startedAt: number
      videoData?: any
      lastSavedAt?: string
    } | null

    const updatedAnswers = { ...(currentProgress?.answers || {}) }
    // Remove video keys from draft answers
    delete updatedAnswers['speaking_task']
    delete updatedAnswers['v_video']
    delete updatedAnswers['video_interview']

    await db
      .update(students)
      .set({
        speakingTaskUrl: null,
        speakingTaskStatus: 'pending',
        speakingTaskScore: null,
        speakingTaskNotes: customNote
          ? `Re-record requested by admissions: ${customNote}`
          : 'Re-record granted by admissions faculty',
        assessmentProgress: currentProgress
          ? {
              step: currentProgress.step ?? 15,
              answers: updatedAnswers,
              route: currentProgress.route ?? null,
              picked: currentProgress.picked ?? null,
              startedAt: currentProgress.startedAt ?? Date.now(),
              videoData: null,
              lastSavedAt: new Date().toISOString(),
            }
          : null,
        updatedAt: new Date(),
      })
      .where(eq(students.id, studentId))

    // 3. Clear speaking video from studentAssessments if previous submission exists
    try {
      const [latestAssessment] = await db
        .select()
        .from(studentAssessments)
        .where(eq(studentAssessments.studentId, studentId))
        .orderBy(desc(studentAssessments.id))
        .limit(1)

      if (latestAssessment) {
        const cleanedAnswers = Array.isArray(latestAssessment.answers)
          ? latestAssessment.answers.map((item: any) => {
              if (
                item.section === 'Speaking' ||
                item.key === 'v_video' ||
                item.key === 'video_interview' ||
                item.key === 'speaking_task' ||
                String(item.answer || '').startsWith('recorded:')
              ) {
                return { ...item, answer: null }
              }
              return item
            })
          : latestAssessment.answers

        await db
          .update(studentAssessments)
          .set({
            videoPublicUrl: null,
            videoStorageKey: null,
            videoSeconds: null,
            videoFilesize: null,
            videoMimeType: null,
            answers: cleanedAnswers,
          })
          .where(eq(studentAssessments.id, latestAssessment.id))
      }
    } catch (assessErr) {
      console.error('[resetSpeakingVideoAction] Failed to clear studentAssessments video:', assessErr)
    }

    // 4. Invalidate old mobile sessions and create a fresh one (valid for 7 days)
    await db
      .update(assessmentMobileSessions)
      .set({
        status: 'expired',
        updatedAt: new Date(),
      })
      .where(eq(assessmentMobileSessions.studentId, studentId))
      .catch(() => {})

    const token = crypto.randomBytes(24).toString('hex')
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    const questionPrompt =
      'Tell us about a time an AI tool confidently got something wrong. How did you notice, and what did you do?'

    await db.insert(assessmentMobileSessions).values({
      studentId,
      sessionToken: token,
      questionKey: 'speaking_task',
      questionPrompt,
      status: 'pending',
      expiresAt,
    })

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.studioincubator.com'
    const recordUrl = `${appUrl}/record/${token}`
    const firstName = existing.name ? existing.name.split(' ')[0] : 'there'

    // 5. Send re-record invitation email if enabled
    let emailSent = false
    if (sendEmail && existing.email) {
      try {
        const emailHtml = `
<!doctype html>
<html>
<body style="font-family:'Manrope',Arial,sans-serif; background-color:#F4F4F7; margin:0; padding:24px; color:#132855;">
  <div style="max-width:600px; margin:0 auto; background:#FFFFFF; border-radius:16px; border:1px solid #E2E8F0; overflow:hidden;">
    <div style="background-color:#E6EEFC; padding:28px 24px 20px 24px; border-bottom:1px solid #D9E6FB;">
      <span style="font-family:monospace; font-size:11px; letter-spacing:2px; text-transform:uppercase; color:#4A5170; display:inline-block; margin-bottom:8px;">STUDIO INCUBATOR · ADMISSIONS</span>
      <h1 style="margin:0; font-size:24px; line-height:30px; font-weight:700; color:#132855;">Action Required: Re-record your Speaking Video</h1>
    </div>

    <div style="padding:28px 24px; font-size:15px; line-height:1.6; color:#132855;">
      <p style="margin-top:0;">Hi <strong>${firstName}</strong>,</p>
      <p>The admissions faculty reviewed your application for Studio Incubator and has granted you an opportunity to re-record your 2-minute speaking video response.</p>

      ${
        customNote
          ? `<div style="background-color:#F8F9FD; border-left:4px solid #FFFC6A; padding:14px 18px; margin:20px 0; border-radius:8px;">
              <strong style="font-size:12px; font-family:monospace; letter-spacing:1px; text-transform:uppercase; color:#4A5170; display:block; margin-bottom:4px;">Admissions Feedback:</strong>
              <p style="margin:0; font-size:14px; color:#132855; line-height:1.5;">${customNote}</p>
            </div>`
          : ''
      }

      <p>Your previous written responses and auto-scores are fully preserved. You only need to complete this 2-minute video. You can record directly inside your mobile phone browser or computer webcam without having to install any app:</p>

      <div style="text-align:center; margin:32px 0;">
        <a href="${recordUrl}" style="background-color:#FFFC6A; color:#132855; font-weight:700; text-decoration:none; padding:15px 32px; border-radius:9999px; display:inline-block; font-size:15px; border:1px solid #132855; box-shadow:0 2px 8px rgba(19,40,85,0.08);">
          Open Video Recording Studio &rarr;
        </a>
      </div>

      <p style="font-size:12px; color:#7F8699; line-height:1.5; margin-bottom:0;">
        Or paste this direct link into your browser:<br>
        <a href="${recordUrl}" style="color:#226CC5; word-break:break-all;">${recordUrl}</a>
      </p>

      <div style="margin-top:28px; padding-top:20px; border-top:1px solid #E2E8F0; font-size:12px; color:#7F8699;">
        <p style="margin:0 0 4px 0;">This re-recording link is active for <strong>7 days</strong>. Speak naturally — we evaluate curiosity and reasoning rather than studio production.</p>
        <p style="margin:0;">Studio Incubator Admissions · Pune, India</p>
      </div>
    </div>
  </div>
</body>
</html>
        `

        const sendResult = await sendOutboundEmail({
          to: existing.email,
          subject: 'Action Required: Re-record your speaking video · Studio Incubator',
          html: emailHtml,
          metadata: {
            triggerKey: 'unlock_next_attempt',
            studentId,
          },
        })
        emailSent = sendResult.success
      } catch (emailErr) {
        console.error('[resetSpeakingVideoAction] Email dispatch error:', emailErr)
      }
    }

    // 6. Log activity audit
    await db
      .insert(studentActivities)
      .values({
        studentId,
        eventType: 'speaking_video_reset',
        title: 'Speaking Video Reset (Re-record Allowed)',
        message: emailSent
          ? `Admissions faculty reset speaking video and dispatched re-record invitation email to ${existing.email}.`
          : 'Admissions faculty reset speaking video.',
        eventData: { recordUrl, token, customNote, emailSent },
      })
      .catch(() => {})

    // 7. Revalidate relevant routes
    revalidatePath('/admin/students')
    revalidatePath(`/admin/students/${studentId}`)
    revalidatePath('/account/assessment')

    return {
      success: true,
      recordUrl,
      token,
      message: emailSent
        ? `Speaking video reset successfully. Re-record invitation email sent to ${existing.email}.`
        : 'Speaking video reset successfully.',
    }
  } catch (error: unknown) {
    console.error('[resetSpeakingVideoAction] Unexpected error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to reset speaking video.',
    }
  }
}
