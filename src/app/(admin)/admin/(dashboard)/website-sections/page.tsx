import React from 'react'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import WebsiteSectionsClient from './_components/WebsiteSectionsClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Website Sections | Studio Incubator Admin',
  description: 'Manage logos, testimonials, and studio photos on marketing pages.',
}

export default async function WebsiteSectionsPage() {
  const sectionsData = await getAllWebsiteSectionsAction()

  return (
    <React.Suspense fallback={<div className="p-8 text-xs font-mono text-[var(--dim)]">Loading website sections...</div>}>
      <WebsiteSectionsClient initialData={sectionsData} />
    </React.Suspense>
  )
}
