import { db } from '@/db'
import { adminNotifications } from '@/db/schema'
import { revalidatePath } from 'next/cache'
import { sendOutboundEmail } from '@/lib/email/emailDispatcher'
import { fetchInternalCampusSettings } from '@/lib/settings/campusSettingsService'
import { isAllowedExternalUrl } from '@/lib/security/urlGuard'

export async function createAdminNotificationInternal(params: {
  type: string
  title: string
  message: string
  link?: string
}) {
  try {
    const [newItem] = await db
      .insert(adminNotifications)
      .values({
        type: params.type,
        title: params.title,
        message: params.message,
        link: params.link || '/admin/leads',
        isRead: false,
      })
      .returning()

    try {
      revalidatePath('/admin')
    } catch {}
    return { success: true, notification: newItem }
  } catch (err) {
    console.error('Failed to create notification:', err)
    return { success: false }
  }
}

export async function dispatchFormNotificationsInternal(params: {
  formName: string
  data: Record<string, unknown>
  notificationsConfig?: {
    enabled?: boolean
    emailNotificationsEnabled?: boolean
    adminRecipients?: string
    webhookEnabled?: boolean
    webhookUrl?: string
    inAppAlertsEnabled?: boolean
  }
}) {
  const { formName, data, notificationsConfig } = params

  if (!notificationsConfig || notificationsConfig.enabled === false) {
    return { dispatched: false, reason: 'Notifications disabled by default for this form' }
  }

  const name =
    (data.name as string) ||
    (data.contactPerson as string) ||
    (data.company as string) ||
    'New Submitter'
  const email = (data.email as string) || ''
  const snippet =
    (data.subject as string) ||
    (data.message as string) ||
    (data.hiringNeeds as string) ||
    (data.notes as string) ||
    'New form submission received.'

  if (notificationsConfig.inAppAlertsEnabled) {
    await createAdminNotificationInternal({
      type: 'lead_submission',
      title: `[New Lead] ${name} submitted ${formName.replace(/_/g, ' ')}`,
      message: `${email ? `${email} · ` : ''}${snippet.slice(0, 100)}`,
      link: `/admin/inbox?form=${formName}`,
    })
  }

  if (
    notificationsConfig.webhookEnabled &&
    notificationsConfig.webhookUrl &&
    isAllowedExternalUrl(notificationsConfig.webhookUrl)
  ) {
    try {
      fetch(notificationsConfig.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'form_submission.created',
          formName,
          data,
          timestamp: new Date().toISOString(),
        }),
      }).catch((err) => console.error('Webhook dispatch failed:', err))
    } catch (err) {
      console.error('Webhook error:', err)
    }
  }

  if (notificationsConfig.emailNotificationsEnabled && notificationsConfig.adminRecipients) {
    try {
      const settings = await fetchInternalCampusSettings().catch(() => null)
      const instituteName = settings?.instituteLegalName || 'Studio Incubator'
      const venue =
        settings?.campusLocation ||
        '101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005'
      const phone = settings?.deskPhone || '+91 70305 08811'

      await sendOutboundEmail({
        to: notificationsConfig.adminRecipients,
        subject: `[New Lead] ${name} submitted ${formName.replace(/_/g, ' ')}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e4ea; border-radius: 12px; background: #ffffff;">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px;">
              <span style="display: inline-block; width: 12px; height: 12px; border-radius: 50%; background: #fffc6a; border: 2px solid #132855;"></span>
              <h2 style="margin: 0; color: #132855; font-size: 18px;">${instituteName} Leads</h2>
            </div>
            <h3 style="color: #132855; margin-top: 0;">New Form Submission: ${formName.replace(/_/g, ' ')}</h3>
            <p style="color: #4d5670; font-size: 14px;"><strong>From:</strong> ${name} ${email ? `&lt;${email}&gt;` : ''}</p>
            <div style="margin: 16px 0; padding: 14px; background: #f5f5f1; border-radius: 8px; font-size: 13px; color: #132855;">
              <pre style="white-space: pre-wrap; font-family: monospace; font-size: 12px; margin: 0;">${JSON.stringify(data, null, 2)}</pre>
            </div>
            <p style="color: #7f8699; font-size: 12px; margin-top: 20px; border-top: 1px solid #e2e4ea; padding-top: 12px;">
              ${instituteName} · ${venue} · Phone: ${phone}
            </p>
          </div>
        `,
        text: `New Form Submission: ${formName}\nName: ${name}\nEmail: ${email}\nData:\n${JSON.stringify(data, null, 2)}`,
        metadata: { formName, data },
      })
    } catch (err) {
      console.error('[dispatchFormNotifications] Email dispatch failed:', err)
    }
  }

  return { dispatched: true }
}
