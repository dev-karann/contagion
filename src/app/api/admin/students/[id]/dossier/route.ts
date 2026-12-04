import { NextRequest, NextResponse } from 'next/server'
import { getStudentFullDossier } from '@/lib/events/journeyDispatcher'
import { getAdminSession } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'

/**
 * GET /api/admin/students/[id]/dossier
 * Strictly requires active Admin session authentication.
 * Returns complete 360-degree applicant data for faculty and admissions review.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Enforce Admin Authentication
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Admin authentication required.' },
        {
          status: 401,
          headers: {
            'X-Robots-Tag': 'noindex, nofollow, noarchive',
            'Cache-Control': 'no-store, no-cache, must-revalidate',
          },
        }
      )
    }

    const { id } = await params
    const studentId = parseInt(id, 10)

    if (isNaN(studentId)) {
      return NextResponse.json({ success: false, error: 'Invalid student ID.' }, { status: 400 })
    }

    const dossier = await getStudentFullDossier(studentId)

    if (!dossier) {
      return NextResponse.json(
        { success: false, error: 'Student dossier not found.' },
        {
          status: 404,
          headers: { 'X-Robots-Tag': 'noindex, nofollow, noarchive' },
        }
      )
    }

    return NextResponse.json(
      {
        success: true,
        data: dossier,
      },
      {
        headers: {
          'X-Robots-Tag': 'noindex, nofollow, noarchive',
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      }
    )
  } catch (error: unknown) {
    console.error('[API Student Dossier] Error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error while fetching dossier.' },
      {
        status: 500,
        headers: { 'X-Robots-Tag': 'noindex, nofollow, noarchive' },
      }
    )
  }
}
