import { NextRequest, NextResponse } from 'next/server'
import { eq, and, desc, gt, ne } from 'drizzle-orm'
import { db } from '@/db'
import { assessmentMobileSessions, students } from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { getAuthenticatedStudent } from '@/app/(frontend)/_actions/studentAuth'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import crypto from 'crypto'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const fetchCache = 'force-no-store'

/**
 * POST: Create or retrieve active mobile session token for QR hand-off
 */
export async function POST(request: NextRequest) {
  try {
    await ensureDatabaseSchema()
    const student = await getAuthenticatedStudent()
    if (!student) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json().catch(() => ({}))
    const questionKey = body.questionKey || 'v_video'
    const questionPrompt = body.questionText || body.questionPrompt || ''
    const forceNew = Boolean(body.forceNew)

    // Auto-detect LAN IP to help phones on the same Wi-Fi reach the local development server
    let localIp: string | null = null
    try {
      const os = await import('os')
      const nets = os.networkInterfaces()
      for (const name of Object.keys(nets)) {
        for (const net of nets[name] || []) {
          if (net.family === 'IPv4' && !net.internal && !net.address.startsWith('127.')) {
            localIp = net.address
            break
          }
        }
        if (localIp) break
      }
    } catch {
      // ignore
    }

    // Reuse existing active session across page refreshes unless candidate explicitly requested a new QR code
    if (!forceNew) {
      const [existingSession] = await db
        .select()
        .from(assessmentMobileSessions)
        .where(
          and(
            eq(assessmentMobileSessions.studentId, student.id),
            eq(assessmentMobileSessions.questionKey, questionKey),
            gt(assessmentMobileSessions.expiresAt, new Date()),
            ne(assessmentMobileSessions.status, 'expired')
          )
        )
        .orderBy(desc(assessmentMobileSessions.id))
        .limit(1)

      if (existingSession) {
        return NextResponse.json({
          success: true,
          sessionToken: existingSession.sessionToken,
          status: existingSession.status,
          videoPublicUrl: existingSession.videoPublicUrl,
          videoSeconds: existingSession.videoSeconds,
          localIp,
          studentName: student.name,
          expiresAt: existingSession.expiresAt.toISOString(),
        })
      }
    }

    // Invalidate prior sessions if forceNew requested
    if (forceNew) {
      await db
        .update(assessmentMobileSessions)
        .set({ status: 'expired', updatedAt: new Date() })
        .where(
          and(
            eq(assessmentMobileSessions.studentId, student.id),
            eq(assessmentMobileSessions.questionKey, questionKey)
          )
        )
        .catch(() => {})
    }

    const sessionToken = crypto.randomBytes(24).toString('hex')
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours

    await db.insert(assessmentMobileSessions).values({
      sessionToken,
      studentId: student.id,
      questionKey,
      questionPrompt,
      status: 'pending',
      expiresAt,
    })

    return NextResponse.json({
      success: true,
      sessionToken,
      status: 'pending',
      localIp,
      studentName: student.name,
      expiresAt: expiresAt.toISOString(),
    })
  } catch (error: unknown) {
    console.error('[API MobileSession POST] Error:', error)
    return NextResponse.json({ success: false, error: 'Failed to create session' }, { status: 500 })
  }
}

/**
 * GET: Poll mobile session status from desktop or load session details on mobile
 */
export async function GET(request: NextRequest) {
  try {
    await ensureDatabaseSchema()
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')

    if (!token) {
      return NextResponse.json({ success: false, error: 'Token is required' }, { status: 400 })
    }

    const [session] = await db
      .select({
        id: assessmentMobileSessions.id,
        sessionToken: assessmentMobileSessions.sessionToken,
        studentId: assessmentMobileSessions.studentId,
        questionKey: assessmentMobileSessions.questionKey,
        questionPrompt: assessmentMobileSessions.questionPrompt,
        status: assessmentMobileSessions.status,
        errorMessage: assessmentMobileSessions.errorMessage,
        videoPublicUrl: assessmentMobileSessions.videoPublicUrl,
        videoSeconds: assessmentMobileSessions.videoSeconds,
        videoFilesize: assessmentMobileSessions.videoFilesize,
        expiresAt: assessmentMobileSessions.expiresAt,
        studentName: students.name,
        studentEmail: students.email,
      })
      .from(assessmentMobileSessions)
      .leftJoin(students, eq(assessmentMobileSessions.studentId, students.id))
      .where(eq(assessmentMobileSessions.sessionToken, token))
      .limit(1)

    if (!session) {
      return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 })
    }

    if (new Date() > new Date(session.expiresAt)) {
      return NextResponse.json({ success: false, status: 'expired', error: 'Session expired' })
    }

    const settings = await getCampusSettingsAction().catch(() => null)
    const videoSettings = {
      sessionLimitMinutes: settings?.assessmentVideoSessionLimitMinutes ?? 10,
      minDurationSeconds: settings?.assessmentVideoMinDurationSeconds ?? 120,
      maxDurationSeconds: settings?.assessmentVideoMaxDurationSeconds ?? 150,
    }

    return NextResponse.json(
      {
        success: true,
        status: session.status,
        errorMessage: session.errorMessage || null,
        studentName: session.studentName || 'Candidate',
        studentEmail: session.studentEmail || null,
        questionKey: session.questionKey,
        questionPrompt: session.questionPrompt || null,
        videoPublicUrl: session.videoPublicUrl,
        videoSeconds: session.videoSeconds,
        videoFilesize: session.videoFilesize,
        videoSettings,
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
          'Pragma': 'no-cache',
          'Expires': '0',
          'Surrogate-Control': 'no-store',
        },
      }
    )
  } catch (error: unknown) {
    console.error('[API MobileSession GET] Error:', error)
    return NextResponse.json({ success: false, error: 'Failed to check session' }, { status: 500 })
  }
}

/**
 * PATCH: Update mobile session status in real-time (connected, recording, uploading, completed, permission_denied, upload_error)
 */
export async function PATCH(request: NextRequest) {
  try {
    await ensureDatabaseSchema()
    const body = await request.json().catch(() => ({}))
    const { token, status, errorMessage } = body

    if (!token || !status) {
      return NextResponse.json({ success: false, error: 'Token and status are required' }, { status: 400 })
    }

    const [session] = await db
      .select()
      .from(assessmentMobileSessions)
      .where(eq(assessmentMobileSessions.sessionToken, token))
      .limit(1)

    if (!session) {
      return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 })
    }

    if (new Date() > new Date(session.expiresAt)) {
      return NextResponse.json({ success: false, error: 'Session expired' }, { status: 410 })
    }

    // Do not revert if already completed
    if (session.status !== 'completed') {
      await db
        .update(assessmentMobileSessions)
        .set({
          status,
          ...(errorMessage !== undefined && { errorMessage: errorMessage || null }),
          updatedAt: new Date(),
        })
        .where(eq(assessmentMobileSessions.id, session.id))
    }

    return NextResponse.json({ success: true, status, errorMessage: errorMessage || null })
  } catch (error: unknown) {
    console.error('[API MobileSession PATCH] Error:', error)
    return NextResponse.json({ success: false, error: 'Failed to update session' }, { status: 500 })
  }
}
