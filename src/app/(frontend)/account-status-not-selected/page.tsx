import React from 'react'
import type { Metadata } from 'next'
import PagePlaceholder from '@/components/ui/PagePlaceholder'

export const metadata: Metadata = {
  title: "Application decision | Studio Incubator",
  description: "Thank you for applying. We encourage you to strengthen your fundamentals and reapply for future cohorts.",
}

export default function Page() {
  return (
    <PagePlaceholder
      badge="Status"
      title="Application decision"
      subtitle="Thank you for applying. We encourage you to strengthen your fundamentals and reapply for future cohorts."
      category="account"
    />
  )
}
