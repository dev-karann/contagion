import { NextRequest, NextResponse } from 'next/server'
import { checkAndDispatchJourneyReminders } from '@/lib/events/journeyDispatcher'
import { processDueScheduledBlasts } from '@/lib/events/blastProcessor'
import { processDueScheduledBlogPosts } from '@/lib/blog/scheduledPublisher'
import { ensureDatabaseSchema } from '@/db/autoMigrate'

/**
 * Scheduled Cron Endpoint for Automated Journey Follow-up Reminders:
 * - Recurring assessment reminders (Day 1: 24h, Day 2: 48h, Day 3: 72h)
 * - 5 deep-dive cards unread reminder (48h)
 * - Cohort application deadline urgency alerts
 * 
 * Can be triggered via Vercel Cron, GitHub Actions, AWS EventBridge, or external HTTP cron.
 * Security: If CRON_SECRET is set in environment, verifies Authorization: Bearer <CRON_SECRET>.
 */
export async function GET(req: NextRequest) {
  return handleCronScan(req)
}

export async function POST(req: NextRequest) {
  return handleCronScan(req)
}

async function handleCronScan(req: NextRequest) {
  try {
    await ensureDatabaseSchema()

    // Fail-closed secret verification (allow unconfigured only in non-production local dev)
    const cronSecret = process.env.CRON_SECRET?.trim()
    if (!cronSecret) {
      if (process.env.NODE_ENV === 'production') {
        return NextResponse.json(
          { success: false, error: 'Cron endpoint disabled: CRON_SECRET is not configured.' },
          { status: 500 }
        )
      }
    } else {
      const authHeader = req.headers.get('authorization')
      const queryKey = req.nextUrl.searchParams.get('key')
      const isAuthorized =
        authHeader === `Bearer ${cronSecret}` ||
        queryKey === cronSecret

      if (!isAuthorized) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
      }
    }

    // Force flag allows running all eligible candidates without time-of-day restriction
    const forceAll = req.nextUrl.searchParams.get('force') === 'true'

    // 1. Process due scheduled custom broadcasts & email blasts
    const blastResult = await processDueScheduledBlasts()

    // 2. Process due scheduled blog posts
    const blogResult = await processDueScheduledBlogPosts()

    // 3. Process automated journey follow-up triggers
    const result = await checkAndDispatchJourneyReminders({ forceAllCronTimes: forceAll })

    return NextResponse.json(
      {
        success: true,
        timestamp: new Date().toISOString(),
        scheduledBlastsProcessed: blastResult.processedCount,
        scheduledBlastsEmailsSent: blastResult.dispatchedEmails,
        scheduledBlogsPublished: blogResult.publishedCount,
        scheduledBlogsSlugs: blogResult.publishedSlugs,
        checkedCount: result.checkedCount,
        dispatchedCount: result.dispatchedEvents.length,
        dispatchedEvents: result.dispatchedEvents,
      },
      { status: 200 }
    )
  } catch (err: unknown) {
    console.error('[CronRemindersAPI] Error running scheduled scan:', err)
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : 'Internal cron error',
      },
      { status: 500 }
    )
  }
}
