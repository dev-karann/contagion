import crypto from 'crypto'
import { db } from '@/db'
import {
  downloadableDocuments,
  documentAccessLinks,
  globalVariables,
  DownloadableDocument,
  DocumentAccessLink,
} from '@/db/schema'
import { eq, desc, and, sql, ilike, or, gt } from 'drizzle-orm'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { resolveDocumentVariablesWithProvider } from './documentVariables'

export interface GenerateLinkParams {
  documentSlug: string
  recipientEmail: string
  recipientPhone?: string
  recipientName?: string
  leadId?: number
  source?: string
  forceNew?: boolean
}

export interface GeneratedLinkResult {
  success: boolean
  url: string
  token: string
  expiresAt: Date
  expiryHours: number
  documentTitle: string
  error?: string
}

/**
 * Fetch all downloadable documents configured in the library.
 */
export async function getAllDownloadableDocuments(): Promise<DownloadableDocument[]> {
  try {
    await ensureDatabaseSchema()
    return await db
      .select()
      .from(downloadableDocuments)
      .orderBy(desc(downloadableDocuments.updatedAt))
  } catch (err) {
    console.warn('[DocumentService] Failed to fetch documents:', err)
    return []
  }
}

/**
 * Fetch a single document by slug.
 */
export async function getDocumentBySlug(slug: string): Promise<DownloadableDocument | null> {
  try {
    await ensureDatabaseSchema()
    const cleanSlug = slug.toLowerCase().trim()
    const underscoreSlug = cleanSlug.replace(/-/g, '_')
    const hyphenSlug = cleanSlug.replace(/_/g, '-')
    const [doc] = await db
      .select()
      .from(downloadableDocuments)
      .where(
        or(
          eq(downloadableDocuments.slug, cleanSlug),
          eq(downloadableDocuments.slug, underscoreSlug),
          eq(downloadableDocuments.slug, hyphenSlug)
        )
      )
      .limit(1)
    return doc || null
  } catch (err) {
    console.warn(`[DocumentService] Failed to fetch document ${slug}:`, err)
    return null
  }
}

/**
 * Generate a unique, cryptographically secure expiring download link for a recipient.
 */
export async function generateExpiringDocumentLink(
  params: GenerateLinkParams
): Promise<GeneratedLinkResult | null> {
  try {
    await ensureDatabaseSchema()
    const doc = await getDocumentBySlug(params.documentSlug)
    if (!doc || !doc.isEnabled) {
      console.warn(`[DocumentService] Document '${params.documentSlug}' not found or disabled.`)
      return null
    }

    const cleanEmail = params.recipientEmail.trim().toLowerCase()
    const baseUrl = (
      process.env.NEXT_PUBLIC_SERVER_URL ||
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.APP_URL ||
      'https://www.studioincubator.com'
    ).replace(/\/$/, '')
    const expiryHours = doc.expiryHours || 168

    if (params.leadId && !params.forceNew) {
      const [existingForLead] = await db
        .select()
        .from(documentAccessLinks)
        .where(
          and(
            eq(documentAccessLinks.leadId, params.leadId),
            eq(documentAccessLinks.documentSlug, doc.slug),
            eq(documentAccessLinks.isRevoked, false),
            gt(documentAccessLinks.expiresAt, new Date())
          )
        )
        .orderBy(desc(documentAccessLinks.id))
        .limit(1)

      if (existingForLead) {
        return {
          success: true,
          url: `${baseUrl}/d/${existingForLead.token}`,
          token: existingForLead.token,
          expiresAt: existingForLead.expiresAt,
          expiryHours,
          documentTitle: doc.title,
        }
      }
    }

    const randomHex = crypto.randomBytes(16).toString('hex')
    const token = `si_doc_${randomHex}`
    const expiresAt = new Date(Date.now() + expiryHours * 60 * 60 * 1000)
    const publicUrl = `${baseUrl}/d/${token}`

    await db.insert(documentAccessLinks).values({
      token,
      documentId: doc.id,
      documentSlug: doc.slug,
      recipientEmail: cleanEmail,
      recipientPhone: params.recipientPhone?.trim() || null,
      recipientName: params.recipientName?.trim() || null,
      leadId: params.leadId || null,
      source: params.source || 'website_form',
      expiresAt,
      downloadCount: 0,
    })

    return {
      success: true,
      url: publicUrl,
      token,
      expiresAt,
      expiryHours,
      documentTitle: doc.title,
    }
  } catch (err) {
    console.error('[DocumentService] Error generating expiring link:', err)
    return null
  }
}

/**
 * Inspects a template message (Email body or WhatsApp text) for any dynamic document URL variables
 * (e.g. {{programme_guide_url}}, {{syllabus_pack_url}}), reuses or generates unique expiring links,
 * and replaces the tokens with the generated URLs.
 */
export async function resolveDocumentVariablesForRecipient({
  text,
  recipientEmail,
  recipientPhone,
  recipientName,
  leadId,
  source = 'automation',
  linkCache,
}: {
  text: string
  recipientEmail: string
  recipientPhone?: string
  recipientName?: string
  leadId?: number
  source?: string
  linkCache?: Map<string, GeneratedLinkResult>
}): Promise<string> {
  if (!text || (!recipientEmail && (!linkCache || linkCache.size === 0))) return text

  const allDocs = await getAllDownloadableDocuments()

  return resolveDocumentVariablesWithProvider({
    text,
    allDocs,
    source,
    linkCache,
    resolveDoc: (slug) => getDocumentBySlug(slug),
    getOrCreateLink: (docSlug) => {
      if (!recipientEmail) return Promise.resolve(null)
      return generateExpiringDocumentLink({
        documentSlug: docSlug,
        recipientEmail,
        recipientPhone,
        recipientName,
        leadId,
        source,
      })
    },
  })
}

/**
 * Synchronize document variables into the globalVariables database table.
 */
export async function syncDocumentGlobalVariable(doc: DownloadableDocument): Promise<void> {
  try {
    await ensureDatabaseSchema()
    const varKey = `${doc.slug}_url`
    const viewKey = `${doc.slug}_view_url`
    const triggerKey = `${doc.slug}_trigger_url`
    const expiryKey = `${doc.slug}_expiry`

    // 1. Primary Download / View URL
    await db
      .insert(globalVariables)
      .values({
        key: varKey,
        label: `${doc.title} Secure Link`,
        category: 'programme',
        value: `https://www.studioincubator.com/d/sample-${doc.slug}-preview`,
        defaultValue: `https://www.studioincubator.com/d/sample-${doc.slug}-preview`,
        description: `Unique time-expiring secure link for ${doc.title}. Auto-generated per candidate lead.`,
        isSystem: false,
      })
      .onConflictDoUpdate({
        target: globalVariables.key,
        set: {
          label: `${doc.title} Secure Link`,
          description: `Unique time-expiring secure link for ${doc.title}. Auto-generated per candidate lead.`,
          updatedAt: new Date(),
        },
      })

    // 2. View-Only URL
    await db
      .insert(globalVariables)
      .values({
        key: viewKey,
        label: `${doc.title} View-Only Link`,
        category: 'programme',
        value: `https://www.studioincubator.com/d/sample-${doc.slug}-preview`,
        defaultValue: `https://www.studioincubator.com/d/sample-${doc.slug}-preview`,
        description: `Protected in-browser view-only reader link for ${doc.title} (restricts saving/downloading).`,
        isSystem: false,
      })
      .onConflictDoUpdate({
        target: globalVariables.key,
        set: {
          label: `${doc.title} View-Only Link`,
          description: `Protected in-browser view-only reader link for ${doc.title} (restricts saving/downloading).`,
          updatedAt: new Date(),
        },
      })

    // 3. Webhook Trigger Dispatch URL
    await db
      .insert(globalVariables)
      .values({
        key: triggerKey,
        label: `${doc.title} Webhook Trigger URL`,
        category: 'programme',
        value: `https://www.studioincubator.com/api/documents/trigger-dispatch?token=sample-token&channel=email`,
        defaultValue: `https://www.studioincubator.com/api/documents/trigger-dispatch?token=sample-token&channel=email`,
        description: `One-click webhook URL to dispatch ${doc.title} to candidate via email or WhatsApp.`,
        isSystem: false,
      })
      .onConflictDoUpdate({
        target: globalVariables.key,
        set: {
          label: `${doc.title} Webhook Trigger URL`,
          description: `One-click webhook URL to dispatch ${doc.title} to candidate via email or WhatsApp.`,
          updatedAt: new Date(),
        },
      })

    // 4. Aliases for programme_guide (view_url, trigger_dispatch_url, triggerDispatchUrl)
    if (doc.slug === 'programme_guide') {
      const aliases = [
        {
          key: 'view_url',
          label: 'Active Document View Link (alias)',
          value: 'https://www.studioincubator.com/d/sample-token',
          description: 'Context-aware view-only reader link for requested document.',
        },
        {
          key: 'viewUrl',
          label: 'Active Document View Link (camelCase)',
          value: 'https://www.studioincubator.com/d/sample-token',
          description: 'Context-aware view-only reader link alias.',
        },
        {
          key: 'trigger_dispatch_url',
          label: 'Webhook Trigger URL (alias)',
          value: 'https://www.studioincubator.com/api/documents/trigger-dispatch?token=sample-token&channel=email',
          description: 'Context-aware webhook URL to dispatch document to candidate.',
        },
        {
          key: 'triggerDispatchUrl',
          label: 'Webhook Trigger URL (camelCase)',
          value: 'https://www.studioincubator.com/api/documents/trigger-dispatch?token=sample-token&channel=email',
          description: 'Context-aware webhook URL alias for n8n/automations.',
        },
      ]

      for (const alias of aliases) {
        await db
          .insert(globalVariables)
          .values({
            key: alias.key,
            label: alias.label,
            category: 'programme',
            value: alias.value,
            defaultValue: alias.value,
            description: alias.description,
            isSystem: false,
          })
          .onConflictDoUpdate({
            target: globalVariables.key,
            set: {
              label: alias.label,
              description: alias.description,
              updatedAt: new Date(),
            },
          })
      }
    }

    // 5. Expiry duration variable
    await db
      .insert(globalVariables)
      .values({
        key: expiryKey,
        label: `${doc.title} Expiry Duration`,
        category: 'programme',
        value: `${doc.expiryHours} hours`,
        defaultValue: `${doc.expiryHours} hours`,
        description: `Configured link expiration duration for ${doc.title}.`,
        isSystem: false,
      })
      .onConflictDoUpdate({
        target: globalVariables.key,
        set: {
          value: `${doc.expiryHours} hours`,
          defaultValue: `${doc.expiryHours} hours`,
          updatedAt: new Date(),
        },
      })
  } catch (err) {
    console.warn('[DocumentService] Failed to sync global variable:', err)
  }
}
