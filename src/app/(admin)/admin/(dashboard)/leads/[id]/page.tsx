import React from 'react'
import {
  getFormSubmissionsAction,
  getFormConfigBySlugAction,
} from '@/app/(admin)/admin/_actions/leadActions'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { getAdminUsersAction } from '@/app/(admin)/admin/_actions/userActions'
import { db } from '@/db'
import { cohorts, readinessSessions } from '@/db/schema'
import { asc, eq, or } from 'drizzle-orm'
import { INITIAL_FORM_CONFIGS, FormConfigItem } from '../_components/types'
import { FormDetailClient } from './_components/FormDetailClient'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{
    id: string
  }>
}

export default async function FormDetailPage({ params }: PageProps) {
  const { id } = await params
  const isBuildPhase = process.env.NEXT_PHASE === 'phase-production-build'
  const [allSubmissions, campusSettings, adminUsers, nextOpenSessions, activeCohorts] = await Promise.all([
    getFormSubmissionsAction(),
    getCampusSettingsAction().catch(() => null),
    getAdminUsersAction().catch(() => []),
    isBuildPhase
      ? Promise.resolve([])
      : db.select().from(readinessSessions).where(eq(readinessSessions.status, 'open')).orderBy(asc(readinessSessions.date)).limit(1).catch(() => []),
    isBuildPhase
      ? Promise.resolve([])
      : db.select().from(cohorts).where(or(eq(cohorts.status, 'open'), eq(cohorts.slug, 'cohort-1'))).limit(1).catch(() => []),
  ])

  const nextSession = nextOpenSessions[0]
  const activeCohort = activeCohorts[0]
  const formatD = (d: Date | string | null | undefined) => {
    if (!d) return ''
    const dt = typeof d === 'string' ? new Date(d) : d
    return isNaN(dt.getTime())
      ? ''
      : dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  const livePreviewOverrides: Record<string, string> = {
    ...(nextSession
      ? {
          session_label: nextSession.label,
          session_time: nextSession.timeSlot || '09:00 AM – 12:00 PM',
          session_date: new Date(nextSession.date).toLocaleDateString('en-IN', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          }),
          pass_code: 'STUDIO-PASS-SAMPLE',
        }
      : { session_label: 'Upcoming Saturday' }),
    ...(activeCohort
      ? {
          cohort_name: activeCohort.name || 'Cohort 1',
          cohort_start_date: formatD(activeCohort.startDate) || 'TBA',
          programme_start: formatD(activeCohort.startDate) || 'TBA',
          deadline_date: formatD(activeCohort.applicationDeadline) || 'TBA',
          cohort_deadline: formatD(activeCohort.applicationDeadline) || 'TBA',
          launch_offer_fee: `₹${(activeCohort.launchOfferFee ?? 130000).toLocaleString('en-IN')}`,
          standard_fee: `₹${(activeCohort.standardFee ?? 150000).toLocaleString('en-IN')}`,
        }
      : {}),
  }

  const defaultSupportEmail = campusSettings?.supportEmail || 'hello@studioincubator.com'

  if (id === 'new') {
    const newForm: FormConfigItem = {
      id: 'new_custom_form',
      name: 'New Custom Form',
      slug: 'new_form',
      route: '/custom-form',
      description: 'Custom inbound form for special event registration or lead capture.',
      badgeColor: 'bg-slate-100 text-slate-700 border-slate-200',
      dotColor: 'bg-slate-500',
      status: 'Live',
      submissionCount: 0,
      fields: [
        { id: '1', label: 'Full Name', name: 'name', type: 'text', required: true, placeholder: '' },
        { id: '2', label: 'Work Email', name: 'email', type: 'email', required: true, placeholder: 'you@example.com' },
        { id: '3', label: 'Inquiry Message', name: 'message', type: 'textarea', required: true, placeholder: 'How can we help?' },
      ],
      clientTemplate: {
        enabled: true,
        subject: 'Thank you for contacting Studio Incubator, {{name}}',
        body: 'Hi {{name}},\n\nThank you for reaching out to Studio Incubator. We have received your submission and our team will get in touch shortly.\n\nWarm regards,\nJuily & JB\nFounders, Studio Incubator',
      },
      adminTemplate: {
        enabled: true,
        targetRecipient: 'admissions@studioincubator.com',
        subject: '[New Submission] {{name}} submitted New Form',
        body: 'New form submission received:\n\nName: {{name}}\nEmail: {{email}}\nMessage: {{message}}',
      },
      notifications: {
        enabled: false,
        emailNotificationsEnabled: true,
        adminRecipients: 'admissions@studioincubator.com',
        clientAutoReplyEnabled: true,
        webhookEnabled: false,
        webhookUrl: '',
        inAppAlertsEnabled: true,
      },
    }

    return (
      <FormDetailClient
        initialForm={newForm}
        submissions={[]}
        isNew={true}
        defaultSupportEmail={defaultSupportEmail}
        adminUsersList={adminUsers}
        campusSettings={campusSettings}
        livePreviewOverrides={livePreviewOverrides}
      />
    )
  }

  const existingForm =
    (await getFormConfigBySlugAction(id)) ||
    INITIAL_FORM_CONFIGS.find((f) => f.id === id || f.slug === id)

  // If not found in known configs, build fallback item
  const form: FormConfigItem = existingForm || {
    id,
    name: id.replace(/[_-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    slug: id,
    route: `/${id}`,
    description: `Dynamic lead capture form for ${id}.`,
    badgeColor: 'bg-slate-100 text-slate-700 border-slate-200',
    dotColor: 'bg-slate-500',
    status: 'Live',
    submissionCount: 0,
    fields: [
      { id: '1', label: 'Full Name', name: 'name', type: 'text', required: true, placeholder: '' },
      { id: '2', label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
    ],
    clientTemplate: {
      enabled: true,
      subject: 'We received your message, {{name}}',
      body: 'Hi {{name}},\n\nThank you for reaching out. We will get back to you shortly.',
    },
    adminTemplate: {
      enabled: true,
      targetRecipient: defaultSupportEmail,
      subject: `[New Lead] {{name}} - ${id}`,
      body: 'New submission received.',
    },
    notifications: {
      enabled: false,
      emailNotificationsEnabled: true,
      adminRecipients: defaultSupportEmail,
      clientAutoReplyEnabled: true,
      webhookEnabled: false,
      webhookUrl: '',
      inAppAlertsEnabled: true,
    },
  }

  const formSubmissions = allSubmissions.filter((s) => s.formName === id)

  return (
    <FormDetailClient
      initialForm={{
        ...form,
        submissionCount: formSubmissions.length,
      }}
      submissions={formSubmissions}
      isNew={false}
      defaultSupportEmail={defaultSupportEmail}
      adminUsersList={adminUsers}
      campusSettings={campusSettings}
      livePreviewOverrides={livePreviewOverrides}
    />
  )
}
