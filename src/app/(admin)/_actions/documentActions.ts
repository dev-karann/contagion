'use server'

import { db } from '@/db'
import {
  downloadableDocuments,
  documentAccessLinks,
  globalVariables,
  emailTemplates,
  DownloadableDocument,
  DocumentAccessLink,
} from '@/db/schema'
import { eq, desc, and, sql, ilike, or } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { getAdminSession } from '@/lib/adminAuth'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { syncDocumentGlobalVariable } from '@/lib/documents/documentService'
import { sendOutboundEmail } from '@/lib/email/emailDispatcher'
import { fetchInternalCampusSettings } from '@/lib/settings/campusSettingsService'
import {
  DEFAULT_DOCUMENT_DISPATCH_HTML,
  DEFAULT_DOCUMENT_ADMIN_SUBJECT,
  DEFAULT_DOCUMENT_ADMIN_HTML,
  DEFAULT_DOCUMENT_CANDIDATE_WA,
  DEFAULT_DOCUMENT_ADMIN_WA,
} from '@/lib/documents/documentTemplateDefaults'
import { GLOBAL_VARIABLE_DEFAULTS, interpolateVariables } from '@/lib/globalVariables'
import { UniversalCommunicationData } from '@/components/admin/communication/types'

export interface DocumentStats {
  totalDocuments: number
  totalIssuedLinks: number
  totalDownloads: number
  activeLinksCount: number
}

export interface IssuedLinksFilter {
  page?: number
  limit?: number
  documentSlug?: string
  status?: 'all' | 'active' | 'expired' | 'revoked' | 'pending_dispatch' | 'dispatched'
  search?: string
}

export interface IssuedLinksResult {
  links: DocumentAccessLink[]
  totalCount: number
  page: number
  totalPages: number
}

/**
 * Fetch all documents and high-level delivery statistics.
 */
export async function getDocumentsOverviewAction(): Promise<{
  documents: DownloadableDocument[]
  stats: DocumentStats
}> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) {
      throw new Error('Unauthorized')
    }

    const docs = await db
      .select()
      .from(downloadableDocuments)
      .orderBy(desc(downloadableDocuments.updatedAt))

    // High-performance count metrics
    const [linksCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(documentAccessLinks)

    const [downloadsCount] = await db
      .select({ count: sql<number>`coalesce(sum(${documentAccessLinks.downloadCount}), 0)::int` })
      .from(documentAccessLinks)

    const [activeCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(documentAccessLinks)
      .where(
        and(
          eq(documentAccessLinks.isRevoked, false),
          sql`${documentAccessLinks.expiresAt} > NOW()`
        )
      )

    return {
      documents: docs,
      stats: {
        totalDocuments: docs.length,
        totalIssuedLinks: Number(linksCount?.count || 0),
        totalDownloads: Number(downloadsCount?.count || 0),
        activeLinksCount: Number(activeCount?.count || 0),
      },
    }
  } catch (err: unknown) {
    console.error('[getDocumentsOverviewAction] Error:', err)
    return {
      documents: [],
      stats: { totalDocuments: 0, totalIssuedLinks: 0, totalDownloads: 0, activeLinksCount: 0 },
    }
  }
}

/**
 * Create or update a downloadable document in the registry.
 * Also synchronizes dynamic variables into custom_global_variables.
 */
export async function saveDocumentAction(data: {
  id?: number
  title: string
  slug: string
  fileUrl: string
  fileName?: string
  description?: string
  category?: string
  expiryHours: number
  maxDownloads?: number | null
  allowDownload?: boolean
  isEnabled?: boolean
}) {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin access required.' }
    }

    const title = data.title.trim()
    const slug = data.slug.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_')
    const fileUrl = data.fileUrl.trim()
    const fileName = (data.fileName || `${slug}.pdf`).trim()
    const expiryHours = Math.max(1, Math.min(720, Number(data.expiryHours) || 168))
    const isEnabled = data.isEnabled ?? true
    const allowDownload = data.allowDownload ?? true

    if (!title || !slug || !fileUrl) {
      return { success: false, error: 'Title, slug, and file URL are required.' }
    }

    const variableKey = `${slug}_url`
    const variableTag = `{{${variableKey}}}`

    let savedDoc: DownloadableDocument

    if (data.id) {
      const [updated] = await db
        .update(downloadableDocuments)
        .set({
          title,
          slug,
          fileUrl,
          fileName,
          description: data.description?.trim() || null,
          category: data.category?.trim() || 'brochure',
          expiryHours,
          maxDownloads: data.maxDownloads ?? null,
          variableKey,
          variableTag,
          allowDownload,
          isEnabled,
          updatedAt: new Date(),
        })
        .where(eq(downloadableDocuments.id, data.id))
        .returning()

      savedDoc = updated
    } else {
      const [inserted] = await db
        .insert(downloadableDocuments)
        .values({
          title,
          slug,
          fileUrl,
          fileName,
          description: data.description?.trim() || null,
          category: data.category?.trim() || 'brochure',
          expiryHours,
          maxDownloads: data.maxDownloads ?? null,
          variableKey,
          variableTag,
          allowDownload,
          isEnabled,
        })
        .returning()

      savedDoc = inserted
    }

    // Sync to global variables catalog
    if (savedDoc) {
      await syncDocumentGlobalVariable(savedDoc)
    }

    revalidatePath('/admin/documents')
    revalidatePath('/admin/variables')
    revalidatePath('/admin/email-templates')
    revalidatePath('/d/[token]', 'page')

    return {
      success: true,
      document: savedDoc,
      message: `Document '${title}' saved successfully. Dynamic variable ${variableTag} is now available!`,
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    return { success: false, error: errorMsg }
  }
}

/**
 * Delete a downloadable document.
 */
export async function deleteDocumentAction(id: number) {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized' }
    }

    const [doc] = await db.select().from(downloadableDocuments).where(eq(downloadableDocuments.id, id)).limit(1)
    if (!doc) {
      return { success: false, error: 'Document not found' }
    }

    await db.delete(downloadableDocuments).where(eq(downloadableDocuments.id, id))
    // Also remove from global variables
    await db.delete(globalVariables).where(eq(globalVariables.key, doc.variableKey))
    await db.delete(globalVariables).where(eq(globalVariables.key, `${doc.slug}_expiry`))

    revalidatePath('/admin/documents')
    revalidatePath('/admin/variables')
    return { success: true, message: `Document '${doc.title}' deleted.` }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

/**
 * Fetch paginated issued document links for the telemetry / management registry tab.
 */
export async function getIssuedLinksAction(filters: IssuedLinksFilter = {}): Promise<IssuedLinksResult> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) {
      throw new Error('Unauthorized')
    }

    const page = Math.max(1, filters.page || 1)
    const limit = Math.min(100, Math.max(10, filters.limit || 25))
    const offset = (page - 1) * limit

    const conditions = []

    if (filters.documentSlug && filters.documentSlug !== 'all') {
      conditions.push(eq(documentAccessLinks.documentSlug, filters.documentSlug))
    }

    if (filters.status === 'active') {
      conditions.push(and(eq(documentAccessLinks.isRevoked, false), sql`${documentAccessLinks.expiresAt} > NOW()`))
    } else if (filters.status === 'expired') {
      conditions.push(and(eq(documentAccessLinks.isRevoked, false), sql`${documentAccessLinks.expiresAt} <= NOW()`))
    } else if (filters.status === 'revoked') {
      conditions.push(eq(documentAccessLinks.isRevoked, true))
    } else if (filters.status === 'pending_dispatch') {
      conditions.push(and(eq(documentAccessLinks.isDispatched, false), eq(documentAccessLinks.isRevoked, false)))
    } else if (filters.status === 'dispatched') {
      conditions.push(eq(documentAccessLinks.isDispatched, true))
    }

    if (filters.search && filters.search.trim()) {
      const q = `%${filters.search.trim().toLowerCase()}%`
      conditions.push(
        or(
          ilike(documentAccessLinks.recipientEmail, q),
          ilike(documentAccessLinks.recipientPhone, q),
          ilike(documentAccessLinks.recipientName, q),
          ilike(documentAccessLinks.token, q)
        )
      )
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    const [countResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(documentAccessLinks)
      .where(whereClause)

    const totalCount = Number(countResult?.count || 0)
    const totalPages = Math.ceil(totalCount / limit) || 1

    const links = await db
      .select()
      .from(documentAccessLinks)
      .where(whereClause)
      .orderBy(desc(documentAccessLinks.createdAt))
      .limit(limit)
      .offset(offset)

    return {
      links,
      totalCount,
      page,
      totalPages,
    }
  } catch (err: unknown) {
    console.error('[getIssuedLinksAction] Error:', err)
    return { links: [], totalCount: 0, page: 1, totalPages: 1 }
  }
}

/**
 * Revoke an active download link immediately.
 */
export async function revokeDocumentLinkAction(token: string) {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized' }

    await db
      .update(documentAccessLinks)
      .set({ isRevoked: true })
      .where(eq(documentAccessLinks.token, token.trim()))

    revalidatePath('/admin/documents')
    revalidatePath(`/d/${token.trim()}`, 'page')
    return { success: true, message: 'Download link revoked.' }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

/**
 * Extend link expiry by X additional hours (e.g. +24h or +48h).
 */
export async function extendLinkExpiryAction(token: string, extraHours = 48) {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized' }

    const [existing] = await db
      .select()
      .from(documentAccessLinks)
      .where(eq(documentAccessLinks.token, token.trim()))
      .limit(1)

    if (!existing) return { success: false, error: 'Link not found' }

    // If currently expired, extend from now(); otherwise extend from current expiresAt
    const baseTime = existing.expiresAt > new Date() ? existing.expiresAt : new Date()
    const newExpiresAt = new Date(baseTime.getTime() + extraHours * 60 * 60 * 1000)

    await db
      .update(documentAccessLinks)
      .set({
        expiresAt: newExpiresAt,
        isRevoked: false,
      })
      .where(eq(documentAccessLinks.token, token.trim()))

    revalidatePath('/admin/documents')
    revalidatePath(`/d/${token.trim()}`, 'page')
    return {
      success: true,
      message: `Link extended by ${extraHours} hours. Valid until ${newExpiresAt.toLocaleDateString('en-IN')}`,
    }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export interface DispatchDocumentLinkParams {
  token: string
  channel?: 'email' | 'whatsapp' | 'n8n'
  triggeredBy?: string
  customWebhookUrl?: string
}

export interface DispatchDocumentLinkResult {
  success: boolean
  message: string
  recipientEmail?: string
  recipientName?: string
  downloadUrl?: string
  token?: string
  dispatchedAt?: string
  error?: string
}

/**
 * Public or admin-triggered dispatch of a downloadable document link.
 * Sends personalized email or forwards payload to n8n webhook.
 */
export async function dispatchDocumentLinkAction(
  params: DispatchDocumentLinkParams
): Promise<DispatchDocumentLinkResult> {
  try {
    await ensureDatabaseSchema()
    const cleanToken = params.token?.trim()
    if (!cleanToken) {
      return { success: false, message: 'Invalid token', error: 'Document token is required' }
    }

    const [link] = await db
      .select()
      .from(documentAccessLinks)
      .where(eq(documentAccessLinks.token, cleanToken))
      .limit(1)

    if (!link) {
      return { success: false, message: 'Link not found', error: 'Document download link does not exist' }
    }

    if (link.isRevoked) {
      return { success: false, message: 'Link revoked', error: 'This download link has been revoked' }
    }

    const [doc] = await db
      .select()
      .from(downloadableDocuments)
      .where(eq(downloadableDocuments.id, link.documentId))
      .limit(1)

    // Critical check: If the document is toggled off in Admin, reject dispatch
    if (!doc || !doc.isEnabled) {
      return {
        success: false,
        message: 'Document disabled',
        error: `Document '${doc?.title || link.documentSlug}' is currently toggled OFF in Admin. Please enable it before dispatching.`,
      }
    }

    // If the link has already expired, automatically renew its validity window before dispatching
    if (new Date() > new Date(link.expiresAt)) {
      const renewedExpiresAt = new Date(Date.now() + (doc.expiryHours || 168) * 60 * 60 * 1000)
      await db
        .update(documentAccessLinks)
        .set({ expiresAt: renewedExpiresAt })
        .where(eq(documentAccessLinks.id, link.id))
      link.expiresAt = renewedExpiresAt
      revalidatePath(`/d/${link.token}`, 'page')
    }

    const baseUrl = (
      process.env.NEXT_PUBLIC_SERVER_URL ||
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.APP_URL ||
      'https://www.studioincubator.com'
    ).replace(/\/$/, '')
    const downloadUrl = `${baseUrl}/d/${link.token}`

    const channel = params.channel || 'email'
    const recipientName = link.recipientName || 'Candidate'
    const firstName = recipientName ? recipientName.split(' ')[0] : 'Candidate'
    const docTitle = doc.title || 'Studio Incubator Programme Guide'

    // 1. Send Outbound Email if channel is email
    if (channel === 'email') {
      const settings = await fetchInternalCampusSettings().catch(() => null)
      const studioName = settings?.instituteLegalName || 'Studio Incubator'
      const studioPhone = settings?.deskPhone || '+91 91729 11988'
      const supportEmail = settings?.supportEmail || 'hello@studioincubator.com'

      // Check if a customizable template exists in custom_email_templates:
      // Priority 1: Document-specific template (e.g. `${link.documentSlug}_dispatch`)
      // Priority 2: Global fallback template ('document_dispatch')
      let [customTpl] = await db
        .select()
        .from(emailTemplates)
        .where(eq(emailTemplates.slug, `${link.documentSlug}_dispatch`))
        .limit(1)

      if (!customTpl) {
        const [defaultTpl] = await db
          .select()
          .from(emailTemplates)
          .where(eq(emailTemplates.slug, 'document_dispatch'))
          .limit(1)
        customTpl = defaultTpl
      }

      let emailSubject = `Your ${docTitle} — ${studioName}`
      let emailHtml = ''
      let emailText = ''

      if (customTpl) {
        // Compile template variables with full global defaults, candidate, and document context
        const contextVariables: Record<string, string> = {
          ...GLOBAL_VARIABLE_DEFAULTS,
          recipient_name: recipientName,
          recipientName: recipientName,
          candidate_name: recipientName,
          first_name: firstName,
          email: link.recipientEmail,
          recipient_email: link.recipientEmail,
          document_title: docTitle,
          doc_title: docTitle,
          download_url: downloadUrl,
          view_url: `${downloadUrl}?view=1`,
          expiry_hours: String(doc?.expiryHours || 168),
          studio_name: studioName,
          studio_phone: studioPhone,
          support_email: supportEmail,
          [`${link.documentSlug}_url`]: downloadUrl,
          [`${link.documentSlug}_view_url`]: `${downloadUrl}?view=1`,
        }

        emailSubject = interpolateVariables(customTpl.subject, contextVariables)
        emailHtml = interpolateVariables(customTpl.htmlContent, contextVariables)

        emailText = `Here is your ${docTitle}, ${recipientName}.\n\nDownload Link (Valid for 7 days):\n${downloadUrl}\n\nWarm regards,\n${studioName}`
      } else {
        // Default built-in Admissions & Curriculum Dossier responsive template
        emailHtml = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 20px; border: 1px solid #e8effb; overflow: hidden; box-shadow: 0 4px 20px rgba(19,40,85,0.06);">
          <div style="background: #132855; padding: 28px 32px 24px; border-bottom: 4px solid #fffc6a;">
            <span style="font-size: 19px; font-weight: 800; color: #ffffff; letter-spacing: -0.02em;">${studioName}</span>
            <div style="font-size: 11px; font-family: monospace; color: #fffc6a; text-transform: uppercase; letter-spacing: 0.1em; margin-top: 4px;">Admissions & Curriculum Dossier</div>
          </div>
          <div style="padding: 32px 32px 28px;">
            <h1 style="margin: 0 0 16px; font-size: 22px; font-weight: 800; color: #132855; letter-spacing: -0.02em; line-height: 1.3;">
              Here is your AI Programme Guide, ${recipientName}.
            </h1>
            <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: #374151;">
              Thank you for requesting the official <strong>${docTitle}</strong> for our 12-week intensive in Shivajinagar, Pune.
            </p>
            <p style="margin: 0 0 24px; font-size: 14.5px; line-height: 1.6; color: #4b5563;">
              This comprehensive guide includes full week-by-week module breakdowns (AI Agents, RAG, Automation with n8n, Evals & Governance), capstone defense criteria, fee structures, and admissions milestone dates.
            </p>
            
            <div style="text-align: center; margin: 32px 0;">
              <a href="${downloadUrl}" style="display: inline-block; background: #fffc6a; color: #132855; font-weight: 800; font-size: 15px; padding: 14px 32px; border-radius: 9999px; text-decoration: none; box-shadow: 0 4px 12px rgba(255,252,106,0.5); letter-spacing: -0.01em;">
                Download Programme Guide (PDF) &rarr;
              </a>
            </div>

            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px 20px; margin: 24px 0; font-size: 12.5px; line-height: 1.5; color: #64748b;">
              <p style="margin: 0 0 4px; font-weight: 600; color: #1e293b;">🔒 Personalized Cryptographic Link:</p>
              <p style="margin: 0 0 6px; word-break: break-all;"><a href="${downloadUrl}" style="color: #2563eb; text-decoration: underline;">${downloadUrl}</a></p>
              <p style="margin: 0; font-size: 11.5px; color: #94a3b8;">This secure download token is valid for 7 days. If it expires, you can request a refreshed link or reach out to admissions.</p>
            </div>

            <p style="margin: 24px 0 0; font-size: 14px; line-height: 1.6; color: #374151;">
              Have questions about Cohort 1 admissions, prerequisites, or scheduling a visit to our Pune studio? Feel free to reply directly to this email or speak with our faculty at <strong>${studioPhone}</strong>.
            </p>
            <p style="margin: 16px 0 0; font-size: 14px; line-height: 1.5; color: #132855; font-weight: 700;">
              Warm regards,<br/>
              <span style="font-weight: 500; color: #4b5563;">Juily &amp; JB — Founders, Studio Incubator</span>
            </p>
          </div>
          <div style="background: #f8fafc; padding: 20px 32px; border-top: 1px solid #e8effb; font-size: 12px; line-height: 1.5; color: #7f8699;">
            <p style="margin: 0 0 4px;"><strong>${studioName}</strong> · Modern Product Design &amp; Agentic AI Studio</p>
            <p style="margin: 0;">Shivajinagar, Pune, Maharashtra 411005 · Support: ${supportEmail}</p>
          </div>
        </div>
      `

        emailText = `Here is your AI Programme Guide, ${recipientName}.\n\nDownload Link (Valid for 7 days):\n${downloadUrl}\n\nWarm regards,\nJuily & JB\nFounders, Studio Incubator`
      }

      await sendOutboundEmail({
        to: link.recipientEmail,
        subject: emailSubject,
        html: emailHtml,
        text: emailText,
        metadata: {
          documentSlug: link.documentSlug,
          token: link.token,
          channel: 'email',
          leadId: link.leadId,
        },
      })
    }

    // 2. Trigger n8n Webhook if configured
    try {
      const settings = await fetchInternalCampusSettings().catch(() => null)
      const targetWebhook = params.customWebhookUrl || settings?.webhookUrl
      if (targetWebhook && targetWebhook.startsWith('http')) {
        await fetch(targetWebhook, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(settings?.webhookSecret ? { 'X-Webhook-Secret': settings.webhookSecret } : {}),
          },
          body: JSON.stringify({
            event: 'document.dispatched',
            documentTitle: doc.title,
            documentSlug: doc.slug,
            recipientName: link.recipientName,
            recipientEmail: link.recipientEmail,
            recipientPhone: link.recipientPhone,
            token: link.token,
            downloadUrl,
            expiresAt: link.expiresAt,
            channel,
            triggeredBy: params.triggeredBy || 'admin',
            leadId: link.leadId,
            timestamp: new Date().toISOString(),
          }),
        })
      }
    } catch (webhookErr) {
      console.warn('[dispatchDocumentLinkAction] n8n webhook notification warning:', webhookErr)
    }

    // 3. Mark link as dispatched in database
    const now = new Date()
    await db
      .update(documentAccessLinks)
      .set({
        isDispatched: true,
        dispatchedAt: now,
        dispatchedBy: params.triggeredBy || 'admin',
        dispatchChannel: channel,
      })
      .where(eq(documentAccessLinks.id, link.id))

    try {
      revalidatePath('/admin/documents')
      revalidatePath('/admin/leads')
    } catch {}

    return {
      success: true,
      message: `Successfully dispatched '${docTitle}' to ${link.recipientEmail}!`,
      recipientEmail: link.recipientEmail,
      recipientName: link.recipientName || 'Candidate',
      downloadUrl,
      token: link.token,
      dispatchedAt: now.toISOString(),
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    console.error('[dispatchDocumentLinkAction] Error:', err)
    return { success: false, message: 'Failed to dispatch document', error: errorMsg }
  }
}

/**
 * Check if a downloadable document is active / enabled.
 */
export async function getDocumentStatusAction(slug: string): Promise<{ isEnabled: boolean; title: string }> {
  try {
    await ensureDatabaseSchema()
    const cleanSlug = slug.toLowerCase().trim()
    const [doc] = await db
      .select({ isEnabled: downloadableDocuments.isEnabled, title: downloadableDocuments.title })
      .from(downloadableDocuments)
      .where(
        or(
          eq(downloadableDocuments.slug, cleanSlug),
          eq(downloadableDocuments.slug, cleanSlug.replace(/-/g, '_')),
          eq(downloadableDocuments.slug, cleanSlug.replace(/_/g, '-'))
        )
      )
      .limit(1)

    return {
      isEnabled: doc?.isEnabled ?? true,
      title: doc?.title || 'AI Programme Guide (PDF)',
    }
  } catch {
    return { isEnabled: true, title: 'AI Programme Guide (PDF)' }
  }
}

// -----------------------------------------------------------------------------
// Outbound Communication & Template Actions (delegated to documentTemplateActions)
// -----------------------------------------------------------------------------
import * as tplActions from './documentTemplateActions'

export async function getDocumentEmailTemplateAction(documentSlug?: string) {
  return tplActions.getDocumentEmailTemplateAction(documentSlug)
}

export async function saveDocumentEmailTemplateAction(params: {
  slug: string
  name?: string
  subject: string
  htmlContent: string
}) {
  return tplActions.saveDocumentEmailTemplateAction(params)
}

export async function sendTestDocumentEmailAction(params: {
  recipientEmail: string
  subject: string
  htmlContent: string
  documentSlug?: string
}) {
  return tplActions.sendTestDocumentEmailAction(params)
}

export async function getDocumentCommunicationDataAction(documentSlug?: string) {
  return tplActions.getDocumentCommunicationDataAction(documentSlug)
}

export async function saveDocumentCommunicationDataAction(params: {
  documentSlug?: string
  data: import('@/components/admin/communication/types').UniversalCommunicationData
}) {
  return tplActions.saveDocumentCommunicationDataAction(params)
}
