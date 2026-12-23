'use server'

import { db } from '@/db'
import { emailBlasts, formSubmissions, emailTemplates } from '@/db/schema'
import { eq, desc, inArray, sql, and, lte } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import {
  getSecondarySmtpSettingsAction,
} from '@/app/(admin)/_actions/emailDispatchActions'
import { sendOutboundEmail, type SmtpConfigOverride } from '@/lib/email/emailDispatcher'
import { executeEmailBlastDispatch, processDueScheduledBlasts } from '@/lib/events/blastProcessor'
import { getAdminSession } from '@/lib/adminAuth'
import { GLOBAL_VARIABLE_DEFAULTS, interpolateVariables } from '@/lib/globalVariables'
import { getLiveGlobalVariablesMap } from '@/app/(admin)/_actions/variableActions'
import { parseCustomRecipients, type CustomRecipient } from '@/lib/customRecipients'

export type { CustomRecipient }

export interface EmailBlastItem {
  id: number
  title: string
  subject: string
  htmlContent: string
  audienceFilter: string
  customEmails?: string | null
  recipientCount: number
  smtpChannel?: 'primary' | 'secondary' | string
  status: 'draft' | 'scheduled' | 'sent' | 'cancelled'
  scheduledAt: Date | null
  sentAt: Date | null
  sentBy: string | null
  createdAt: Date
  updatedAt: Date
}

export interface AudienceCounts {
  all: number
  contact: number
  project_brief: number
  [key: string]: number
}

/**
 * Get all past and scheduled email broadcasts
 */
export async function getEmailBlastsAction(): Promise<EmailBlastItem[]> {
  const session = await getAdminSession()
  if (!session) return []

  try {
    await ensureDatabaseSchema()
    // Process any scheduled broadcasts whose trigger time has arrived
    await processDueScheduledBlasts()

    const blasts = await db
      .select()
      .from(emailBlasts)
      .orderBy(desc(emailBlasts.createdAt))
    return blasts as EmailBlastItem[]
  } catch (err) {
    console.error('[getEmailBlastsAction] Error:', err)
    return []
  }
}

/**
 * Get live candidate counts for each audience filter segment
 */
export async function getStudentAudienceCountsAction(): Promise<AudienceCounts> {
  const session = await getAdminSession()
  if (!session) {
    return { all: 0, contact: 0, project_brief: 0 }
  }

  try {
    await ensureDatabaseSchema()
    const submissions = await db.select().from(formSubmissions)
    const countUnique = (list: typeof submissions) => {
      const seen = new Set<string>()
      for (const s of list) {
        const email = String(((s.data as Record<string, unknown>) || {}).email || '').trim().toLowerCase()
        if (email) seen.add(email)
      }
      return seen.size
    }

    return {
      all: countUnique(submissions),
      contact: countUnique(submissions.filter((s) => s.formName === 'contact')),
      project_brief: countUnique(submissions.filter((s) => s.formName === 'project_brief')),
    }
  } catch (err) {
    console.error('[getStudentAudienceCountsAction] Error:', err)
    return { all: 0, contact: 0, project_brief: 0 }
  }
}

/**
 * Create and optionally dispatch or schedule an email blast
 */
export async function createEmailBlastAction(params: {
  title: string
  subject: string
  htmlContent: string
  audienceFilter: string
  customEmails?: string | null
  sendNow: boolean
  isDraft?: boolean
  existingDraftId?: number
  scheduledAt?: string | null
  sentBy?: string
  smtpChannel?: 'primary' | 'secondary'
}) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }
    await ensureDatabaseSchema()
    const isCustomEmailAudience = params.audienceFilter === 'custom_emails'
    const customRecipients = isCustomEmailAudience ? parseCustomRecipients(params.customEmails) : []
    const allSubs = isCustomEmailAudience ? [] : await db.select().from(formSubmissions)
    const filteredSubs =
      params.audienceFilter === 'all'
        ? allSubs
        : allSubs.filter((s) => s.formName === params.audienceFilter)

    const seenEmails = new Set<string>()
    for (const s of filteredSubs) {
      const email = String(((s.data as Record<string, unknown>) || {}).email || '').trim().toLowerCase()
      if (email) seenEmails.add(email)
    }

    const calculatedRecipientCount = isCustomEmailAudience
      ? customRecipients.length
      : seenEmails.size

    // 1. SAVE AS DRAFT
    if (params.isDraft) {
      if (params.existingDraftId) {
        const [record] = await db
          .update(emailBlasts)
          .set({
            title: params.title.trim() || 'Untitled Announcement Draft',
            subject: params.subject.trim() || 'No Subject',
            htmlContent: params.htmlContent || '',
            audienceFilter: params.audienceFilter,
            customEmails: params.customEmails || null,
            recipientCount: calculatedRecipientCount,
            smtpChannel: params.smtpChannel || 'primary',
            status: 'draft',
            updatedAt: new Date(),
          })
          .where(eq(emailBlasts.id, params.existingDraftId))
          .returning()

        revalidatePath('/admin/inbox')
        revalidatePath('/admin/email-templates')
        return {
          success: true,
          message: 'Broadcast draft updated successfully.',
          blast: record,
        }
      }

      const [record] = await db
        .insert(emailBlasts)
        .values({
          title: params.title.trim() || 'Untitled Announcement Draft',
          subject: params.subject.trim() || 'No Subject',
          htmlContent: params.htmlContent || '',
          audienceFilter: params.audienceFilter,
          customEmails: params.customEmails || null,
          recipientCount: calculatedRecipientCount,
          smtpChannel: params.smtpChannel || 'primary',
          status: 'draft',
          sentBy: params.sentBy || 'Admissions Desk',
        })
        .returning()

      revalidatePath('/admin/inbox')
      revalidatePath('/admin/email-templates')
      return {
        success: true,
        message: 'Broadcast draft saved successfully.',
        blast: record,
      }
    }

    if (params.sendNow) {
      const sentCount = await executeEmailBlastDispatch({
        id: params.existingDraftId || undefined,
        title: params.title.trim(),
        subject: params.subject.trim(),
        htmlContent: params.htmlContent,
        audienceFilter: params.audienceFilter,
        customEmails: params.customEmails,
        sentBy: params.sentBy || 'Admissions Desk',
        smtpChannel: params.smtpChannel || 'primary',
      })

      if (params.existingDraftId) {
        const [record] = await db
          .update(emailBlasts)
          .set({
            title: params.title.trim(),
            subject: params.subject.trim(),
            htmlContent: params.htmlContent,
            audienceFilter: params.audienceFilter,
            customEmails: params.customEmails || null,
            recipientCount: sentCount,
            smtpChannel: params.smtpChannel || 'primary',
            status: 'sent',
            sentAt: new Date(),
            sentBy: params.sentBy || 'Admissions Desk',
            updatedAt: new Date(),
          })
          .where(eq(emailBlasts.id, params.existingDraftId))
          .returning()

        revalidatePath('/admin/inbox')
        revalidatePath('/admin/email-templates')
        return {
          success: true,
          message: `Successfully dispatched email blast to ${sentCount} recipient(s)!`,
          blast: record,
        }
      }

      const [record] = await db
        .insert(emailBlasts)
        .values({
          title: params.title.trim(),
          subject: params.subject.trim(),
          htmlContent: params.htmlContent,
          audienceFilter: params.audienceFilter,
          customEmails: params.customEmails || null,
          recipientCount: sentCount,
          smtpChannel: params.smtpChannel || 'primary',
          status: 'sent',
          sentAt: new Date(),
          sentBy: params.sentBy || 'Admissions Desk',
        })
        .returning()

      revalidatePath('/admin/inbox')
      revalidatePath('/admin/email-templates')
      return {
        success: true,
        message: `Successfully dispatched email blast to ${sentCount} recipient(s)!`,
        blast: record,
      }
    } else {
      // Schedule for later
      let scheduledDate = new Date(Date.now() + 24 * 3600 * 1000)
      if (params.scheduledAt) {
        const parsed = new Date(params.scheduledAt)
        if (!isNaN(parsed.getTime())) {
          scheduledDate = parsed
        }
      }

      // If scheduled time has already passed or is right now (within 15 seconds), dispatch immediately!
      if (scheduledDate.getTime() <= Date.now() + 15000) {
        const sentCount = await executeEmailBlastDispatch({
          id: params.existingDraftId || undefined,
          title: params.title.trim(),
          subject: params.subject.trim(),
          htmlContent: params.htmlContent,
          audienceFilter: params.audienceFilter,
          customEmails: params.customEmails,
          sentBy: params.sentBy || 'Admissions Desk',
          smtpChannel: params.smtpChannel || 'primary',
        })

        if (params.existingDraftId) {
          const [record] = await db
            .update(emailBlasts)
            .set({
              title: params.title.trim(),
              subject: params.subject.trim(),
              htmlContent: params.htmlContent,
              audienceFilter: params.audienceFilter,
              customEmails: params.customEmails || null,
              recipientCount: sentCount,
              smtpChannel: params.smtpChannel || 'primary',
              status: 'sent',
              sentAt: new Date(),
              sentBy: params.sentBy || 'Admissions Desk',
              updatedAt: new Date(),
            })
            .where(eq(emailBlasts.id, params.existingDraftId))
            .returning()

          revalidatePath('/admin/inbox')
          revalidatePath('/admin/email-templates')
          return {
            success: true,
            message: `Scheduled time has arrived — broadcast dispatched immediately to ${sentCount} recipient(s)!`,
            blast: record,
          }
        }

        const [record] = await db
          .insert(emailBlasts)
          .values({
            title: params.title.trim(),
            subject: params.subject.trim(),
            htmlContent: params.htmlContent,
            audienceFilter: params.audienceFilter,
            customEmails: params.customEmails || null,
            recipientCount: sentCount,
            smtpChannel: params.smtpChannel || 'primary',
            status: 'sent',
            sentAt: new Date(),
            sentBy: params.sentBy || 'Admissions Desk',
          })
          .returning()

        revalidatePath('/admin/inbox')
        revalidatePath('/admin/email-templates')
        return {
          success: true,
          message: `Scheduled time has arrived — broadcast dispatched immediately to ${sentCount} recipient(s)!`,
          blast: record,
        }
      }

      // Scheduled for the future
      if (params.existingDraftId) {
        const [record] = await db
          .update(emailBlasts)
          .set({
            title: params.title.trim(),
            subject: params.subject.trim(),
            htmlContent: params.htmlContent,
            audienceFilter: params.audienceFilter,
            customEmails: params.customEmails || null,
            recipientCount: calculatedRecipientCount,
            smtpChannel: params.smtpChannel || 'primary',
            status: 'scheduled',
            scheduledAt: scheduledDate,
            sentBy: params.sentBy || 'Admissions Desk',
            updatedAt: new Date(),
          })
          .where(eq(emailBlasts.id, params.existingDraftId))
          .returning()

        revalidatePath('/admin/inbox')
        revalidatePath('/admin/email-templates')
        return {
          success: true,
          message: `Email blast scheduled for ${scheduledDate.toLocaleString()} targeting ${calculatedRecipientCount} recipient(s).`,
          blast: record,
        }
      }

      const [record] = await db
        .insert(emailBlasts)
        .values({
          title: params.title.trim(),
          subject: params.subject.trim(),
          htmlContent: params.htmlContent,
          audienceFilter: params.audienceFilter,
          customEmails: params.customEmails || null,
          recipientCount: calculatedRecipientCount,
          smtpChannel: params.smtpChannel || 'primary',
          status: 'scheduled',
          scheduledAt: scheduledDate,
          sentBy: params.sentBy || 'Admissions Desk',
        })
        .returning()

      revalidatePath('/admin/inbox')
      revalidatePath('/admin/email-templates')
      return {
        success: true,
        message: `Email blast scheduled for ${scheduledDate.toLocaleString()} targeting ${calculatedRecipientCount} recipient(s).`,
        blast: record,
      }
    }
  } catch (err: unknown) {
    console.error('[createEmailBlastAction] Error:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to dispatch blast' }
  }
}

/**
 * Instantly triggers dispatch for a scheduled email blast without waiting for its scheduled time
 */
export async function dispatchScheduledBlastNowAction(id: number): Promise<{
  success: boolean
  message: string
  sentCount?: number
}> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, message: 'Unauthorized: Admin authentication required.' }
    }
    await ensureDatabaseSchema()
    const [b] = await db.select().from(emailBlasts).where(eq(emailBlasts.id, id)).limit(1)
    if (!b) return { success: false, message: 'Broadcast not found.' }

    const sentCount = await executeEmailBlastDispatch({
      id: b.id,
      title: b.title,
      subject: b.subject,
      htmlContent: b.htmlContent,
      audienceFilter: b.audienceFilter,
      customEmails: b.customEmails,
      sentBy: 'Admissions Desk (Manual Dispatch)',
    })

    await db
      .update(emailBlasts)
      .set({
        status: 'sent',
        sentAt: new Date(),
        recipientCount: sentCount,
        updatedAt: new Date(),
      })
      .where(eq(emailBlasts.id, b.id))

    try {
      revalidatePath('/admin/inbox')
      revalidatePath('/admin/email-templates')
    } catch {
      // Ignore when executed from background scheduler outside request context
    }

    return {
      success: true,
      message: `Broadcast "${b.title}" immediately dispatched to ${sentCount} recipient(s).`,
      sentCount,
    }
  } catch (err) {
    console.error('[dispatchScheduledBlastNowAction] Error:', err)
    return {
      success: false,
      message: err instanceof Error ? err.message : 'Failed to dispatch broadcast',
    }
  }
}

/**
 * Cancel a scheduled email blast
 */
export async function cancelEmailBlastAction(id: number) {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()
    await db
      .update(emailBlasts)
      .set({ status: 'cancelled', updatedAt: new Date() })
      .where(eq(emailBlasts.id, id))

    try {
      revalidatePath('/admin/inbox')
      revalidatePath('/admin/email-templates')
    } catch {
      // Ignore when executed from background scheduler outside request context
    }
    return { success: true, message: 'Scheduled blast cancelled.' }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Error cancelling blast' }
  }
}

/**
 * Delete an email broadcast (e.g. draft or cancelled blast)
 */
export async function deleteEmailBlastAction(id: number) {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()
    await db.delete(emailBlasts).where(eq(emailBlasts.id, id))
    try {
      revalidatePath('/admin/inbox')
      revalidatePath('/admin/email-templates')
    } catch {
      // Ignore when executed from background scheduler outside request context
    }
    return { success: true, message: 'Broadcast deleted successfully.' }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to delete broadcast' }
  }
}

/**
 * Send test blast email to verify layout and SMTP delivery
 */
export async function sendTestBlastEmailAction({
  subject,
  htmlContent,
  recipientEmail,
  smtpChannel = 'primary',
  secondarySmtpOverride,
  sampleOverrides,
}: {
  subject: string
  htmlContent: string
  recipientEmail: string
  smtpChannel?: 'primary' | 'secondary'
  secondarySmtpOverride?: SmtpConfigOverride
  sampleOverrides?: Record<string, string>
}) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.', message: 'Unauthorized' }
    }
    await ensureDatabaseSchema()

    const cleanRecipient = (recipientEmail || '').trim()
    if (!cleanRecipient || !cleanRecipient.includes('@')) {
      return {
        success: false,
        error: 'Please enter a valid custom test email address.',
        message: 'Please enter a valid custom test email address.',
      }
    }

    let override: SmtpConfigOverride | undefined = undefined
    if (smtpChannel === 'secondary') {
      if (secondarySmtpOverride?.host) {
        override = secondarySmtpOverride
      } else {
        const sec = await getSecondarySmtpSettingsAction()
        if (sec.host) {
          override = {
            host: sec.host,
            port: sec.port,
            user: sec.user,
            password: sec.password,
            fromName: sec.fromName,
            fromEmail: sec.fromEmail,
            secure: sec.secure,
          }
        }
      }
    }

    const liveGlobalVars: Record<string, string> = await getLiveGlobalVariablesMap().catch(() => ({}))
    const dummyVars: Record<string, string> = {
      ...GLOBAL_VARIABLE_DEFAULTS,
      ...liveGlobalVars,
      first_name: 'Sameer',
      name: 'Sameer Joshi',
      full_name: 'Sameer Joshi',
      phone: '+91 98220 12345',
      credits: '6,000',
      final_fee: '1,44,000',
      net_fee: '1,44,000',
      cohort_name: liveGlobalVars.cohort_name || 'Cohort 1',
      status: 'Selected',
      deadline_date: 'TBA',
      portal_url: liveGlobalVars.portal_url || 'https://www.studioincubator.com/account',
      assessment_url: liveGlobalVars.assessment_url || 'https://www.studioincubator.com/account/assessment',
      total_score: '84/100',
      ...(sampleOverrides || {}),
      // Always bind test recipient email variables to the custom test inbox rather than list samples
      email: cleanRecipient,
      recipient_email: cleanRecipient,
      recipientEmail: cleanRecipient,
    }

    const subj = interpolateVariables(subject, dummyVars)
    const html = interpolateVariables(htmlContent, dummyVars)

    const res = await sendOutboundEmail({
      to: cleanRecipient,
      subject: `[Test Blast] ${subj}`,
      html,
      text: html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      smtpOverride: override,
    })

    return {
      success: res.success,
      message: res.success
        ? `Test blast delivered via ${override ? 'Secondary SMTP Relay' : res.driver} to ${cleanRecipient}!`
        : res.message,
      ...(!res.success ? { error: res.message } : {}),
    }
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'Error sending test blast'
    return { success: false, error: errMsg, message: errMsg }
  }
}

/**
 * Save custom email layout into custom_email_templates
 * so it immediately appears in the unified template dropdown across all triggers and broadcasts!
 */
export async function saveCustomTemplateAction({
  name,
  subject,
  htmlContent,
  description,
}: {
  name: string
  subject: string
  htmlContent: string
  description?: string
}) {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `tpl-${Date.now()}`

    const [newTemplate] = await db
      .insert(emailTemplates)
      .values({
        slug,
        name: name.trim(),
        subject: subject.trim(),
        htmlContent,
        description: description?.trim() || 'Custom reusable email template',
        variables: ['first_name', 'full_name', 'email', 'credits', 'final_fee', 'portal_url'],
      })
      .returning()

    revalidatePath('/admin/email-templates')
    return {
      success: true,
      message: `Template "${name}" saved to library! It is now selectable in the template dropdown.`,
      template: newTemplate,
    }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Error saving template' }
  }
}
