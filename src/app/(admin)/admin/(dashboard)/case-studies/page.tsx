import React from 'react'
import {
  getCaseStudiesAdminAction,
  getCaseStudyCategoriesAdminAction,
} from '@/app/(admin)/_actions/caseStudyActions'
import { CaseStudiesClient } from './_components/CaseStudiesClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Case Studies Manager | Admin',
  description:
    'Create, compose sections, assign categories, and publish dynamic /case-study/* pages.',
}

export default async function CaseStudiesAdminPage() {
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
