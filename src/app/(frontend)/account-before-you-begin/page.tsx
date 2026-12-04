import React from 'react'
import type { Metadata } from 'next'
import PagePlaceholder from '@/components/ui/PagePlaceholder'

export const metadata: Metadata = {
  title: "Before you begin: application assessment | Studio Incubator",
  description: "A 20-minute behavioural and problem-solving evaluation. No prior coding or design knowledge required.",
}

export default function Page() {
  return (
    <PagePlaceholder
      badge="Assessment"
      title="Before you begin: application assessment"
      subtitle="A 20-minute behavioural and problem-solving evaluation. No prior coding or design knowledge required."
      category="account"
    />
  )
}
