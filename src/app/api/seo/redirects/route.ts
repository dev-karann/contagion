import { NextResponse } from 'next/server'
import { db } from '@/db'
import { seoRedirects } from '@/db/schema'
import { eq, sql } from 'drizzle-orm'
import { getAdminSession } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'

/**
 * Fast endpoint for Next.js 16 proxy.ts redirect resolution
 */
export async function GET() {
  try {
    const active = await db
      .select({
        id: seoRedirects.id,
        sourceUrl: seoRedirects.sourceUrl,
        destinationUrl: seoRedirects.destinationUrl,
        matchType: seoRedirects.matchType,
        ignoreCase: seoRedirects.ignoreCase,
        statusCode: seoRedirects.statusCode,
      })
      .from(seoRedirects)
      .where(eq(seoRedirects.isActive, true))

    return NextResponse.json(
      { redirects: active },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=10, stale-while-revalidate=30',
        },
      }
    )
  } catch (err) {
    return NextResponse.json({ redirects: [] }, { status: 500 })
  }
}

/**
 * Endpoint to record redirect intercept hits asynchronously
 */
export async function POST(request: Request) {
  try {
    const session = await getAdminSession()
    const internalSecret = process.env.CRON_SECRET || process.env.AUTH_SECRET
    const headerSecret = request.headers.get('x-internal-secret')
    const isInternal = Boolean(internalSecret && headerSecret === internalSecret)

    if (!session && !isInternal) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const id = body?.id
    if (typeof id === 'number') {
      await db
        .update(seoRedirects)
        .set({
          hitCount: sql`${seoRedirects.hitCount} + 1`,
          lastAccessedAt: new Date(),
        })
        .where(eq(seoRedirects.id, id))
    }
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ success: false }, { status: 400 })
  }
}
