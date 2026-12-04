import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { documentAccessLinks, downloadableDocuments } from '@/db/schema'
import { eq, desc, and, sql } from 'drizzle-orm'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { verifyDocumentApiAuth } from '@/lib/documentApiAuth'

export const dynamic = 'force-dynamic'

/**
 * n8n / Webhook Query Endpoint to fetch document download requests.
 * Requires active Admin session OR API key (via x-api-key, Bearer, or ?key=).
 *
 * Query params:
 * - status: 'pending' (default) | 'dispatched' | 'all'
 * - slug: e.g. 'programme_guide'
 * - token: specific token lookup
 * - limit: max records (default 50)
 */
export async function GET(req: NextRequest) {
  try {
    // 1. Verify User Login / API Key Authentication
    const auth = await verifyDocumentApiAuth(req)
    if (!auth.authorized) {
      return NextResponse.json(
        {
          success: false,
          error: auth.error || 'Unauthorized: Admin authentication required.',
        },
        {
          status: 401,
          headers: {
            'X-Robots-Tag': 'noindex, nofollow, noarchive',
            'Cache-Control': 'no-store, no-cache, must-revalidate',
          },
        }
      )
    }

    await ensureDatabaseSchema()
    const url = new URL(req.url)
    const status = url.searchParams.get('status') || 'pending'
    const slug = url.searchParams.get('slug') || ''
    const token = url.searchParams.get('token') || ''
    const limit = Math.min(200, Math.max(1, Number(url.searchParams.get('limit') || 50)))

    const baseUrl = (
      process.env.NEXT_PUBLIC_SERVER_URL ||
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.APP_URL ||
      'https://www.studioincubator.com'
    ).replace(/\/$/, '')

    const conditions = []

    if (token) {
      conditions.push(eq(documentAccessLinks.token, token.trim()))
    }

    if (slug && slug !== 'all') {
      conditions.push(eq(documentAccessLinks.documentSlug, slug.trim()))
    }

    if (status === 'pending') {
      conditions.push(eq(documentAccessLinks.isDispatched, false))
      conditions.push(eq(documentAccessLinks.isRevoked, false))
    } else if (status === 'dispatched') {
      conditions.push(eq(documentAccessLinks.isDispatched, true))
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    const rows = await db
      .select({
        id: documentAccessLinks.id,
        token: documentAccessLinks.token,
        documentSlug: documentAccessLinks.documentSlug,
        recipientName: documentAccessLinks.recipientName,
        recipientEmail: documentAccessLinks.recipientEmail,
        recipientPhone: documentAccessLinks.recipientPhone,
        leadId: documentAccessLinks.leadId,
        source: documentAccessLinks.source,
        expiresAt: documentAccessLinks.expiresAt,
        downloadCount: documentAccessLinks.downloadCount,
        lastDownloadedAt: documentAccessLinks.lastDownloadedAt,
        isRevoked: documentAccessLinks.isRevoked,
        isDispatched: documentAccessLinks.isDispatched,
        dispatchedAt: documentAccessLinks.dispatchedAt,
        dispatchedBy: documentAccessLinks.dispatchedBy,
        dispatchChannel: documentAccessLinks.dispatchChannel,
        createdAt: documentAccessLinks.createdAt,
        docTitle: downloadableDocuments.title,
        docIsEnabled: downloadableDocuments.isEnabled,
      })
      .from(documentAccessLinks)
      .leftJoin(downloadableDocuments, eq(documentAccessLinks.documentId, downloadableDocuments.id))
      .where(whereClause)
      .orderBy(desc(documentAccessLinks.createdAt))
      .limit(limit)

    const now = new Date().getTime()

    const requests = rows.map((r) => {
      const expires = new Date(r.expiresAt).getTime()
      return {
        id: r.id,
        recipientName: r.recipientName || 'Candidate',
        recipientEmail: r.recipientEmail,
        recipientPhone: r.recipientPhone || null,
        documentTitle: r.docTitle || 'AI Programme Guide (PDF)',
        documentSlug: r.documentSlug,
        documentActive: r.docIsEnabled ?? true,
        token: r.token,
        downloadUrl: `${baseUrl}/d/${r.token}`,
        viewUrl: `${baseUrl}/d/${r.token}?view=1`,
        triggerDispatchUrl: `${baseUrl}/api/documents/trigger-dispatch?token=${r.token}`,
        isDispatched: r.isDispatched,
        dispatchedAt: r.dispatchedAt,
        dispatchedBy: r.dispatchedBy,
        dispatchChannel: r.dispatchChannel,
        downloadCount: r.downloadCount,
        lastDownloadedAt: r.lastDownloadedAt,
        isRevoked: r.isRevoked,
        isExpired: now > expires,
        expiresAt: r.expiresAt,
        createdAt: r.createdAt,
      }
    })

    return NextResponse.json(
      {
        success: true,
        count: requests.length,
        filter: { status, slug: slug || 'all', limit },
        requests,
      },
      {
        headers: {
          'X-Robots-Tag': 'noindex, nofollow, noarchive',
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      }
    )
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    return NextResponse.json(
      { success: false, error: errorMsg },
      {
        status: 500,
        headers: {
          'X-Robots-Tag': 'noindex, nofollow, noarchive',
        },
      }
    )
  }
}
