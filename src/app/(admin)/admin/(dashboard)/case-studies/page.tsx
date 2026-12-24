import React from 'react'
import {
  getCaseStudiesAdminAction,
  getCaseStudyCategoriesAdminAction,
  syncCaseStudyRoutesAction,
} from '@/app/(admin)/_actions/caseStudyActions'
import { CaseStudiesClient } from './_components/CaseStudiesClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Case Studies Manager | Admin',
  description:
    'Assign categories, images, excerpts, work types, and visibility to hardcoded /case-study/* pages.',
}

export default async function CaseStudiesAdminPage() {
  // Auto-discover any newly added hardcoded /case-study/<slug>/page.tsx routes on load
  // (page is already protected by DashboardLayout's getAdminSession check).
  await syncCaseStudyRoutesAction({ requireSession: false })

  const [caseStudiesRes, categoriesRes] = await Promise.all([
    getCaseStudiesAdminAction(),
    getCaseStudyCategoriesAdminAction(),
  ])

  return (
    <div className="space-y-6">
      <CaseStudiesClient
        initialItems={caseStudiesRes.success ? caseStudiesRes.data : []}
        initialCategories={categoriesRes.success ? categoriesRes.data : []}
      />
    </div>
  )
}
