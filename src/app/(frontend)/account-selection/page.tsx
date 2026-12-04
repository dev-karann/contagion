import React from 'react'
import type { Metadata } from 'next'
import PagePlaceholder from '@/components/ui/PagePlaceholder'

export const metadata: Metadata = {
  title: "How selection works | Studio Incubator",
  description: "Cohort cap of 12 learners: evaluation rubrics, interview panel, and assessment scoring criteria.",
}

export default function Page() {
  return (
    <PagePlaceholder
      badge="Admissions"
      title="How selection works"
      subtitle="Cohort cap of 12 learners: evaluation rubrics, interview panel, and assessment scoring criteria."
      category="account"
    />
  )
}
