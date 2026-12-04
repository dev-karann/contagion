import { NextRequest, NextResponse } from 'next/server'
import { eq, and, gt, ne } from 'drizzle-orm'
import * as jose from 'jose'
import { db } from '@/db'
import { assessmentMobileSessions, students } from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { getStudentJwtSecret } from '@/lib/security/jwtSecrets'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const STUDENT_COOKIE_NAME = 'studio-student-session'

/**
 * GET /api/assessment/mobile-session/continue?token=...&step=15
 * Secure auto-auth bridge: Authenticates the mobile browser using the valid QR session token
 * and redirects directly to the assessment at the specific step.
 */
export async function GET(request: NextRequest) {
  try {
    await ensureDatabaseSchema()
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')
    const stepParam = searchParams.get('step') || '15'

    if (!token) {
      return NextResponse.redirect(new URL('/log-in?redirect=/account/assessment', request.url))
    }

    // Verify session token
    const [session] = await db
      .select()
      .from(assessmentMobileSessions)
      .where(
        and(
          eq(assessmentMobileSessions.sessionToken, token),
          gt(assessmentMobileSessions.expiresAt, new Date()),
          ne(assessmentMobileSessions.status, 'expired')
        )
      )
      .limit(1)

    if (!session) {
      return NextResponse.redirect(new URL('/log-in?redirect=/account/assessment', request.url))
    }

    // Find student
    const [student] = await db
      .select()
      .from(students)
      .where(eq(students.id, session.studentId))
      .limit(1)

    if (!student || student.isSuspended) {
      return NextResponse.redirect(new URL('/log-in?redirect=/account/assessment', request.url))
    }

    // Sign JWT token
    const jwtToken = await new jose.SignJWT({
      id: student.id,
      uuid: student.uuid,
      email: student.email,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('7d')
      .sign(getStudentJwtSecret())

    const destination = `/account/assessment?step=${encodeURIComponent(stepParam)}`
    const redirectUrl = new URL(destination, request.url)
    const response = NextResponse.redirect(redirectUrl)

    // Set authentication cookie on mobile response
    response.cookies.set(STUDENT_COOKIE_NAME, jwtToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })

    return response
  } catch (error) {
    console.error('[API MobileSession Continue] Error:', error)
    return NextResponse.redirect(new URL('/log-in?redirect=/account/assessment', request.url))
  }
}
