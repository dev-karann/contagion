import React from 'react'
import { listCaseStudiesAction } from '@/app/(admin)/_actions/caseStudyActions'
import CaseStudyListClient from './_components/CaseStudyListClient'

export const dynamic = 'force-dynamic'

export default async function CaseStudiesPage() {
  const res = await listCaseStudiesAction()
  return <CaseStudyListClient initialItems={res.data || []} />
}
