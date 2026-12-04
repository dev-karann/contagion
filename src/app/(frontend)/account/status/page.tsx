import { redirect } from 'next/navigation'
import { getAuthenticatedStudent } from '@/app/(frontend)/_actions/studentAuth'

export const dynamic = 'force-dynamic'

export default async function AccountStatusRootPage() {
  const student = await getAuthenticatedStudent()

  if (!student) {
    redirect('/log-in')
  }

  const status = student.status

  if (status === 'selected' || status === 'enrolled') {
    redirect('/account/status/selected')
  }

  if (status === 'on_hold') {
    redirect('/account/status/on-hold')
  }

  if (status === 'rejected' || status === 'not_selected') {
    redirect('/account/status/not-selected')
  }

  // If assessment has been submitted or candidate is under review
  if (student.assessmentSubmitted || status === 'under_review' || status === 'submitted') {
    redirect('/account/status/submitted')
  }

  // Otherwise, user hasn't submitted an assessment yet
  redirect('/account')
}
