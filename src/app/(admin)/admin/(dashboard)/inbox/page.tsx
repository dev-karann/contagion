import React from 'react'
import {
  getFormSubmissionsAction,
  getFormConfigsAction,
} from '@/app/(admin)/admin/_actions/leadActions'
import {
  getEmailBlastsAction,
  getStudentAudienceCountsAction,
} from '@/app/(admin)/admin/_actions/blastActions'
import { getEmailTemplatesAction } from '@/app/(admin)/admin/_actions/emailActions'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { getGlobalVariablesAction } from '@/app/(admin)/_actions/variableActions'
import { getAdminSession } from '@/lib/adminAuth'
import { InboxClient } from './_components/InboxClient'

export const dynamic = 'force-dynamic'

interface PageProps {
  searchParams?: Promise<{
    tab?: string
    form?: string
    id?: string
  }>
}

export default async function InboxPage({ searchParams }: PageProps) {
  const [leads, blasts, templates, audienceCounts, settings, session, formConfigs, globalVars] =
    await Promise.all([
      getFormSubmissionsAction(),
      getEmailBlastsAction(),
      getEmailTemplatesAction(),
      getStudentAudienceCountsAction(),
      getCampusSettingsAction().catch(() => null),
      getAdminSession().catch(() => null),
      getFormConfigsAction(),
      getGlobalVariablesAction().catch(() => null),
    ])

  const params = await searchParams
  const initialTab = (
    params?.tab === 'broadcasts' ? 'broadcasts' : 'inquiries'
  ) as 'inquiries' | 'broadcasts'
  const initialFormFilter = params?.form || 'all'
  const initialSelectedId = params?.id ? Number(params.id) : undefined

  const supportEmail =
    settings?.supportEmail || session?.email || 'hello@studioincubator.com'

  return (
    <InboxClient
      initialLeads={leads}
      initialBlasts={blasts}
      availableTemplates={templates}
      audienceCounts={audienceCounts}
      formConfigs={formConfigs}
      initialTab={initialTab}
      initialFormFilter={initialFormFilter}
      initialSelectedId={initialSelectedId}
      supportEmail={supportEmail}
      customGlobalVariables={globalVars?.variables || []}
    />
  )
}
