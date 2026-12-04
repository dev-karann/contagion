import React from 'react'
import type { Metadata } from 'next'
import PagePlaceholder from '@/components/ui/PagePlaceholder'

export const metadata: Metadata = {
  title: "How the studio works | Studio Incubator",
  description: "Daily rhythm, in-person studio setup, mentors, critique panels, hardware specs, and code of conduct.",
}

export default function Page() {
  return (
    <PagePlaceholder
      badge="Studio Life"
      title="How the studio works"
      subtitle="Daily rhythm, in-person studio setup, mentors, critique panels, hardware specs, and code of conduct."
      category="account"
    />
  )
}
