'use server'

import { db } from '@/db'
import { emailTemplates } from '@/db/schema'
import { eq, or } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { sendOutboundEmail } from '@/lib/email/emailDispatcher'
import { fetchInternalCampusSettings } from '@/lib/settings/campusSettingsService'
import { requireAdminSession } from '@/lib/adminAuth'
import {
  DEFAULT_DOCUMENT_DISPATCH_HTML,
  DEFAULT_DOCUMENT_ADMIN_SUBJECT,
  DEFAULT_DOCUMENT_ADMIN_HTML,
  DEFAULT_DOCUMENT_CANDIDATE_WA,
  DEFAULT_DOCUMENT_ADMIN_WA,
} from '@/lib/documents/documentTemplateDefaults'
import { GLOBAL_VARIABLE_DEFAULTS, interpolateVariables } from '@/lib/globalVariables'
import { UniversalCommunicationData } from '@/components/admin/communication/types'

/**
 * Fetch the email template used for PDF dispatch.
 */
export async function getDocumentEmailTemplateAction(documentSlug?: string): Promise<{
  success: boolean
  isCustom: boolean
  slug: string
  name: string
  subject: string
  htmlContent: string
  updatedAt?: string
}> {
  try {
    await requireAdminSession()
    await ensureDatabaseSchema()
    const targetSlug =
      documentSlug && documentSlug !== 'all'
        ? `${documentSlug.replace(/-/g, '_')}_dispatch`
        : 'document_dispatch'

    const [tpl] = await db
      .select()
      .from(emailTemplates)
      .where(eq(emailTemplates.slug, targetSlug))
      .limit(1)

    if (tpl) {
      return {
        success: true,
        isCustom: true,
        slug: tpl.slug,
        name: tpl.name,
        subject: tpl.subject,
        htmlContent: tpl.htmlContent,
        updatedAt: tpl.updatedAt ? new Date(tpl.updatedAt).toISOString() : undefined,
      }
    }

    return {
      success: true,
      isCustom: false,
      slug: targetSlug,
      name:
        documentSlug && documentSlug !== 'all'
          ? `${documentSlug} Delivery Template`
          : 'Default Document Delivery Dossier',
      subject: 'Your {{document_title}} — {{studio_name}}',
      htmlContent: DEFAULT_DOCUMENT_DISPATCH_HTML,
    }
  } catch (err) {
    console.warn('[getDocumentEmailTemplateAction] Error:', err)
    return {
      success: false,
      isCustom: false,
      slug: 'document_dispatch',
      name: 'Default Document Delivery Dossier',
      subject: 'Your {{document_title}} — {{studio_name}}',
      htmlContent: DEFAULT_DOCUMENT_DISPATCH_HTML,
    }
  }
}

/**
 * Save or update the default document delivery email template.
 */
export async function saveDocumentEmailTemplateAction({
  slug,
  name,
  subject,
  htmlContent,
}: {
  slug: string
  name?: string
  subject: string
  htmlContent: string
}): Promise<{ success: boolean; message: string; error?: string }> {
  try {
    await requireAdminSession()
    await ensureDatabaseSchema()
    const cleanSlug = slug.trim().toLowerCase().replace(/-/g, '_')
    const tplName =
      name?.trim() ||
      (cleanSlug === 'document_dispatch'
        ? 'Default Document Delivery Dossier'
        : `${cleanSlug} Delivery Template`)

    const [existing] = await db
      .select({ id: emailTemplates.id })
      .from(emailTemplates)
      .where(eq(emailTemplates.slug, cleanSlug))
      .limit(1)

    if (existing) {
      await db
        .update(emailTemplates)
        .set({
          name: tplName,
          subject: subject.trim(),
          htmlContent,
          updatedAt: new Date(),
        })
        .where(eq(emailTemplates.id, existing.id))
    } else {
      await db.insert(emailTemplates).values({
        slug: cleanSlug,
        name: tplName,
        subject: subject.trim(),
        htmlContent,
        description: 'Auto-dispatched email template for candidate document delivery',
        variables: [
          'recipient_name',
          'first_name',
          'document_title',
          'download_url',
          'view_url',
          'expiry_hours',
          'studio_name',
          'studio_phone',
          'support_email',
        ],
      })
    }

    revalidatePath('/admin/documents')
    revalidatePath('/admin/email-templates')
    return { success: true, message: `Email template "${tplName}" saved successfully as default.` }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to save email template'
    return { success: false, error: msg, message: msg }
  }
}

/**
 * Send a sample preview test email of the document dispatch template.
 */
export async function sendTestDocumentEmailAction({
  recipientEmail,
  subject,
  htmlContent,
  documentSlug = 'programme_guide',
}: {
  recipientEmail: string
  subject: string
  htmlContent: string
  documentSlug?: string
}): Promise<{ success: boolean; message: string; error?: string }> {
  try {
    await requireAdminSession()
    const cleanEmail = recipientEmail.trim().toLowerCase()
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, message: 'Invalid recipient email address.', error: 'Invalid email' }
    }

    const settings = await fetchInternalCampusSettings().catch(() => null)
    const studioName = settings?.instituteLegalName || 'Studio Incubator'
    const studioPhone = settings?.deskPhone || '+91 91729 11988'
    const supportEmail = settings?.supportEmail || 'hello@studioincubator.com'

    const testContext: Record<string, string> = {
      ...GLOBAL_VARIABLE_DEFAULTS,
      recipient_name: 'Sameer Joshi',
      recipientName: 'Sameer Joshi',
      first_name: 'Sameer',
      candidate_name: 'Sameer Joshi',
      document_title: 'AI Programme Guide (PDF)',
      doc_title: 'AI Programme Guide (PDF)',
      download_url: 'https://www.studioincubator.com/d/si_doc_preview_token',
      view_url: 'https://www.studioincubator.com/d/si_doc_preview_token?view=1',
      studio_name: studioName,
      studio_phone: studioPhone,
      support_email: supportEmail,
      expiry_hours: '168',
      [`${documentSlug}_url`]: 'https://www.studioincubator.com/d/si_doc_preview_token',
      [`${documentSlug}_view_url`]: 'https://www.studioincubator.com/d/si_doc_preview_token?view=1',
    }

    const compiledSubj = `[Test Preview] ${interpolateVariables(subject, testContext)}`
    const compiledHtml = interpolateVariables(htmlContent, testContext)

    const res = await sendOutboundEmail({
      to: cleanEmail,
      subject: compiledSubj,
      html: compiledHtml,
      metadata: {
        isTest: true,
        channel: 'email',
      },
    })

    if (res.success) {
      return {
        success: true,
        message: `Test email successfully dispatched to ${cleanEmail} via ${res.driver || 'SMTP'}.`,
      }
    } else {
      return {
        success: false,
        message: res.message || 'Failed to dispatch test email.',
        error: res.message,
      }
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error sending test email'
    return { success: false, message: msg, error: msg }
  }
}

/**
 * Fetch unified outbound communication configuration for documents.
 */
export async function getDocumentCommunicationDataAction(documentSlug?: string): Promise<{
  success: boolean
  data: UniversalCommunicationData
  isCustom: boolean
  updatedAt?: string
}> {
  try {
    await requireAdminSession()
    await ensureDatabaseSchema()
    const baseSlug =
      documentSlug && documentSlug !== 'all'
        ? documentSlug.trim().toLowerCase().replace(/-/g, '_')
        : 'document_dispatch'

    const candSlug = baseSlug.endsWith('_dispatch') ? baseSlug : `${baseSlug}_dispatch`
    const adminSlug = `${baseSlug}_admin`
    const waCandSlug = `${baseSlug}_wa_candidate`
    const waAdminSlug = `${baseSlug}_wa_admin`

    const templates = await db
      .select()
      .from(emailTemplates)
      .where(
        or(
          eq(emailTemplates.slug, candSlug),
          eq(emailTemplates.slug, adminSlug),
          eq(emailTemplates.slug, waCandSlug),
          eq(emailTemplates.slug, waAdminSlug),
          eq(emailTemplates.slug, 'document_dispatch')
        )
      )

    const candTpl =
      templates.find((t) => t.slug === candSlug) ||
      templates.find((t) => t.slug === 'document_dispatch')
    const adminTpl = templates.find((t) => t.slug === adminSlug)
    const waCandTpl = templates.find((t) => t.slug === waCandSlug)
    const waAdminTpl = templates.find((t) => t.slug === waAdminSlug)

    const isCustom = Boolean(candTpl && candTpl.slug === candSlug)

    return {
      success: true,
      isCustom,
      updatedAt: candTpl?.updatedAt ? new Date(candTpl.updatedAt).toISOString() : undefined,
      data: {
        sendToCandidate: true,
        candidateSubject: candTpl?.subject || 'Your {{document_title}} — {{studio_name}}',
        candidateHtml: candTpl?.htmlContent || DEFAULT_DOCUMENT_DISPATCH_HTML,
        candidateRecipientEmail: 'sameer.joshi@example.com',
        candidateRecipientName: 'Sameer Joshi',

        sendToAdmin: true,
        adminSubject: adminTpl?.subject || DEFAULT_DOCUMENT_ADMIN_SUBJECT,
        adminHtml: adminTpl?.htmlContent || DEFAULT_DOCUMENT_ADMIN_HTML,
        adminRecipients: 'hello@studioincubator.com',

        sendWhatsappCandidate: true,
        candidateWhatsappMessage: waCandTpl?.htmlContent || DEFAULT_DOCUMENT_CANDIDATE_WA,
        candidateWhatsappImageUrl:
          waCandTpl?.subject && waCandTpl.subject !== 'Candidate WhatsApp'
            ? waCandTpl.subject
            : undefined,

        sendWhatsappAdmin: true,
        adminWhatsappMessage: waAdminTpl?.htmlContent || DEFAULT_DOCUMENT_ADMIN_WA,
        adminWhatsappImageUrl:
          waAdminTpl?.subject && waAdminTpl.subject !== 'Admin WhatsApp Alert'
            ? waAdminTpl.subject
            : undefined,
        adminWhatsappPhone: '+91 70305 08811',
      },
    }
  } catch (err: unknown) {
    console.error('[getDocumentCommunicationDataAction] Error:', err)
    return {
      success: false,
      isCustom: false,
      data: {
        sendToCandidate: true,
        candidateSubject: 'Your {{document_title}} — {{studio_name}}',
        candidateHtml: DEFAULT_DOCUMENT_DISPATCH_HTML,
        sendToAdmin: true,
        adminSubject: DEFAULT_DOCUMENT_ADMIN_SUBJECT,
        adminHtml: DEFAULT_DOCUMENT_ADMIN_HTML,
        adminRecipients: 'hello@studioincubator.com',
        sendWhatsappCandidate: true,
        candidateWhatsappMessage: DEFAULT_DOCUMENT_CANDIDATE_WA,
        sendWhatsappAdmin: true,
        adminWhatsappMessage: DEFAULT_DOCUMENT_ADMIN_WA,
      },
    }
  }
}

/**
 * Save unified outbound communication templates for a document scope.
 */
export async function saveDocumentCommunicationDataAction({
  documentSlug,
  data,
}: {
  documentSlug?: string
  data: UniversalCommunicationData
}): Promise<{ success: boolean; message: string; error?: string }> {
  try {
    await requireAdminSession()
    await ensureDatabaseSchema()
    const baseSlug =
      documentSlug && documentSlug !== 'all'
        ? documentSlug.trim().toLowerCase().replace(/-/g, '_')
        : 'document_dispatch'

    const candSlug = baseSlug.endsWith('_dispatch') ? baseSlug : `${baseSlug}_dispatch`
    const adminSlug = `${baseSlug}_admin`
    const waCandSlug = `${baseSlug}_wa_candidate`
    const waAdminSlug = `${baseSlug}_wa_admin`

    const upsertTpl = async (slug: string, name: string, subject: string, htmlContent: string) => {
      const [existing] = await db
        .select({ id: emailTemplates.id })
        .from(emailTemplates)
        .where(eq(emailTemplates.slug, slug))
        .limit(1)

      if (existing) {
        await db
          .update(emailTemplates)
          .set({ name, subject: subject.trim(), htmlContent, updatedAt: new Date() })
          .where(eq(emailTemplates.id, existing.id))
      } else {
        await db.insert(emailTemplates).values({
          slug,
          name,
          subject: subject.trim(),
          htmlContent,
          description: `Auto-dispatched template for ${slug}`,
        })
      }
    }

    await Promise.all([
      upsertTpl(
        candSlug,
        `${baseSlug} Candidate Delivery Template`,
        data.candidateSubject || 'Your {{document_title}} — {{studio_name}}',
        data.candidateHtml || DEFAULT_DOCUMENT_DISPATCH_HTML
      ),
      upsertTpl(
        adminSlug,
        `${baseSlug} Admissions Alert Template`,
        data.adminSubject || DEFAULT_DOCUMENT_ADMIN_SUBJECT,
        data.adminHtml || DEFAULT_DOCUMENT_ADMIN_HTML
      ),
      upsertTpl(
        waCandSlug,
        `${baseSlug} Candidate WhatsApp Template`,
        data.candidateWhatsappImageUrl?.trim() || 'Candidate WhatsApp',
        data.candidateWhatsappMessage || DEFAULT_DOCUMENT_CANDIDATE_WA
      ),
      upsertTpl(
        waAdminSlug,
        `${baseSlug} Admin WhatsApp Template`,
        data.adminWhatsappImageUrl?.trim() || 'Admin WhatsApp Alert',
        data.adminWhatsappMessage || DEFAULT_DOCUMENT_ADMIN_WA
      ),
    ])

    revalidatePath('/admin/documents')
    revalidatePath('/admin/email-templates')
    return { success: true, message: 'Document communication templates saved successfully.' }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to save communication templates'
    return { success: false, error: msg, message: msg }
  }
}
