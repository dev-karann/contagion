import React from 'react'
import type { Metadata } from 'next'
import PagePlaceholder from '@/components/ui/PagePlaceholder'

export const metadata: Metadata = {
  title: "Application on hold | Studio Incubator",
  description: "Your application has been placed on the reserve list for the upcoming cohort.",
}

export default function Page() {
  return (
    <PagePlaceholder
      badge="Status"
      title="Application on hold"
      subtitle="Your application has been placed on the reserve list for the upcoming cohort."
      category="account"
    />
  )
}
