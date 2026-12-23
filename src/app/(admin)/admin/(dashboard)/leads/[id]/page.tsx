import React from 'react'
import {
  getFormSubmissionsAction,
  getFormConfigBySlugAction,
} from '@/app/(admin)/admin/_actions/leadActions'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { getAdminUsersAction } from '@/app/(admin)/admin/_actions/userActions'
import { db } from '@/db'
import { readinessSessions } from '@/db/schema'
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
  const [allSubmissions, campusSettings, adminUsers] = await Promise.all([
    getFormSubmissionsAction(),
    getCampusSettingsAction().catch(() => null),
    getAdminUsersAction().catch(() => []),
  ])

  const livePreviewOverrides: Record<string, string> = {}

  const defaultSupportEmail = campusSettings?.supportEmail || 'hello@contagion.com'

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
