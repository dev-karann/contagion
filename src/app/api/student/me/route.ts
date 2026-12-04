import { NextResponse } from 'next/server'
import { getAuthenticatedStudent } from '@/app/(frontend)/_actions/studentAuth'

export async function GET() {
  try {
    const student = await getAuthenticatedStudent()
    if (!student) {
      return NextResponse.json({ authenticated: false, student: null }, { status: 200 })
    }

    const avatarUrl = student.avatar || null

    return NextResponse.json({
      authenticated: true,
      student: {
        id: student.id,
        name: student.name,
        email: student.email,
        avatar: avatarUrl,
        phone: student.phone,
        linkedin: student.linkedin,
        background: student.background,
        cohort: student.cohort,
        assignedPod: student.assignedPod,
        status: student.status,
        creditsEarned: student.creditsEarned,
        scholarshipBand: student.scholarshipBand,
        scholarshipAmount: student.scholarshipAmount,
        finalFee: student.finalFee,
        paymentOption: student.paymentOption,
        depositPaid: student.depositPaid,
        seatConfirmed: student.seatConfirmed,
        seatConfirmedAt: student.seatConfirmedAt
          ? new Date(student.seatConfirmedAt).toISOString()
          : null,
        checklistHardware: student.checklistHardware,
        checklistTools: student.checklistTools,
        checklistAttendance: student.checklistAttendance,
        checklistIntegrity: student.checklistIntegrity,
        checklistDiscoveryBooked: student.checklistDiscoveryBooked,
        checklistSubmittedAt: student.checklistSubmittedAt
          ? new Date(student.checklistSubmittedAt).toISOString()
          : null,
        canAccessSyllabus: student.canAccessSyllabus,
        canSubmitTasks: student.canSubmitTasks,
        canViewPodRoster: student.canViewPodRoster,
        customNotice: student.customNotice,
        feedbackToCandidate: student.feedbackToCandidate,
      },
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal error'
    return NextResponse.json({ authenticated: false, error: message }, { status: 500 })
  }
}
