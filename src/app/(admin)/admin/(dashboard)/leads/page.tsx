import React from 'react'
import { redirect } from 'next/navigation'
import {
  getFormSubmissionsAction,
  getFormConfigsAction,
} from '@/app/(admin)/admin/_actions/leadActions'
import { LeadsClient } from './_components/LeadsClient'

export const dynamic = 'force-dynamic'

interface PageProps {
  searchParams?: Promise<{
    tab?: string
    form?: string
  }>
}

export default async function LeadsPage({ searchParams }: PageProps) {
  const params = await searchParams

  // Submissions feed has moved permanently to the dedicated Inbox & Outreach hub (/admin/inbox)
  if (params?.tab === 'submissions') {
    if (params.form && params.form !== 'all') {
      redirect(`/admin/inbox?form=${params.form}`)
    }
    redirect('/admin/inbox')
  }

  const [leads, formConfigs] = await Promise.all([
    getFormSubmissionsAction(),
    getFormConfigsAction(),
  ])

  const initialTab = params?.tab === 'components' ? 'components' : 'forms'

  return (
    <LeadsClient
      initialLeads={leads}
      initialFormConfigs={formConfigs}
      initialTab={initialTab}
    />
  )
}
