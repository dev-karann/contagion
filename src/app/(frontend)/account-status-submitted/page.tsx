import React from 'react'
import type { Metadata } from 'next'
import PagePlaceholder from '@/components/ui/PagePlaceholder'

export const metadata: Metadata = {
  title: "Application submitted | Studio Incubator",
  description: "Your assessment is with the faculty review panel. We review applications within 48 hours.",
}

export default function Page() {
  return (
    <PagePlaceholder
      badge="Status"
      title="Application submitted"
      subtitle="Your assessment is with the faculty review panel. We review applications within 48 hours."
      category="account"
    />
  )
}
