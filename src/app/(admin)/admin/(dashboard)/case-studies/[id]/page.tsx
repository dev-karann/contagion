import React from 'react'
import { notFound } from 'next/navigation'
import { getCaseStudyByIdAction } from '@/app/(admin)/_actions/caseStudyActions'
import CaseStudyEditorClient from '../_components/CaseStudyEditorClient'

export const dynamic = 'force-dynamic'

export default async function EditCaseStudyPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const numericId = Number(id)
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound()
  }

  const res = await getCaseStudyByIdAction(numericId)
  if (!res.success || !res.data) {
    notFound()
  }

  return <CaseStudyEditorClient mode="edit" initialData={res.data} />
}
