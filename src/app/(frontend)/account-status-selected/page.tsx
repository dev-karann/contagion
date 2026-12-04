import React from 'react'
import type { Metadata } from 'next'
import PagePlaceholder from '@/components/ui/PagePlaceholder'

export const metadata: Metadata = {
  title: "You're selected | Studio Incubator",
  description: "Congratulations! You have been accepted into Cohort 1. Complete your seat reservation below.",
}

export default function Page() {
  return (
    <PagePlaceholder
      badge="Status"
      title="You're selected!"
      subtitle="Congratulations! You have been accepted into Cohort 1. Complete your seat reservation below."
      category="account"
    />
  )
}
