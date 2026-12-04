import React from 'react'
import { getEmailTemplatesAction } from '@/app/(admin)/admin/_actions/emailActions'
import { getJourneyTriggersAction } from '@/app/(admin)/admin/_actions/triggerActions'
import { getEmailBlastsAction, getStudentAudienceCountsAction } from '@/app/(admin)/admin/_actions/blastActions'
import { getAdminSession } from '@/lib/adminAuth'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { EmailTemplatesClient } from './_components/EmailTemplatesClient'

export const dynamic = 'force-dynamic'

export default async function EmailTemplatesPage() {
  const [templates, triggers, blasts, counts, session, settings] = await Promise.all([
    getEmailTemplatesAction(),
    getJourneyTriggersAction(),
    getEmailBlastsAction(),
    getStudentAudienceCountsAction(),
    getAdminSession().catch(() => null),
    getCampusSettingsAction().catch(() => null),
  ])

  const defaultRecipientEmail = session?.email || settings?.supportEmail || 'hello@studioincubator.com'

  return (
    <EmailTemplatesClient
      initialTemplates={templates}
      initialTriggers={triggers}
      initialBlasts={blasts}
      audienceCounts={counts}
      defaultRecipientEmail={defaultRecipientEmail}
      whatsappAdminAlertsEnabled={settings?.whatsappAdminAlertsEnabled ?? true}
      whatsappAdminAlertPhone={settings?.whatsappAdminAlertPhone || '+91 70305 08822'}
    />
  )
}
