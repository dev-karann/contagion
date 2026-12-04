import React from 'react'
import type { Metadata } from 'next'
import PagePlaceholder from '@/components/ui/PagePlaceholder'

export const metadata: Metadata = {
  title: "Your fee and scholarship | Studio Incubator",
  description: "Transparent fee schedule, available instalment structures, and how your earned credits reduce your total fee.",
}

export default function Page() {
  return (
    <PagePlaceholder
      badge="Finances"
      title="Your fee and scholarship"
      subtitle="Transparent fee schedule, available instalment structures, and how your earned credits reduce your total fee."
      category="account"
    />
  )
}
