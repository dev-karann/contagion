import React from 'react'
import type { Metadata } from 'next'
import PagePlaceholder from '@/components/ui/PagePlaceholder'

export const metadata: Metadata = {
  title: "What you'll learn and build | Studio Incubator",
  description: "Detailed week-by-week curriculum: Level 1 Foundations, Level 2 Agents & RAG, Level 3 Capstone Defense.",
}

export default function Page() {
  return (
    <PagePlaceholder
      badge="Syllabus"
      title="What you'll learn and build"
      subtitle="Detailed week-by-week curriculum: Level 1 Foundations, Level 2 Agents & RAG, Level 3 Capstone Defense."
      category="account"
    />
  )
}
