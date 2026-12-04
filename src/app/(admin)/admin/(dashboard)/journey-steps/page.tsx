import { redirect } from 'next/navigation'

export default function JourneyStepsPage() {
  redirect('/admin/academic-controls?tab=journey_copy')
}
