import { checkAndDispatchJourneyReminders } from '@/lib/events/journeyDispatcher'
import { processDueScheduledBlasts } from '@/lib/events/blastProcessor'
import { processDueScheduledBlogPosts } from '@/lib/blog/scheduledPublisher'

const globalForCron = globalThis as unknown as {
  __studioCronStarted?: boolean
  __studioCronRunning?: boolean
  __studioCronLastMinuteKey?: string
}

function getMinuteKeyIST(): string {
  const timeZone = process.env.CRON_TIMEZONE || 'Asia/Kolkata'
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date())

  const get = (t: string) => parts.find((p) => p.type === t)?.value || '00'
  return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}`
}

async function runScheduledTick() {
  if (globalForCron.__studioCronRunning) return

  const minuteKey = getMinuteKeyIST()
  if (globalForCron.__studioCronLastMinuteKey === minuteKey) return

  globalForCron.__studioCronLastMinuteKey = minuteKey
  globalForCron.__studioCronRunning = true

  try {
    const [blastRes, reminderRes, blogRes] = await Promise.all([
      processDueScheduledBlasts(),
      checkAndDispatchJourneyReminders({ forceAllCronTimes: false }),
      processDueScheduledBlogPosts(),
    ])

    if (
      blastRes.processedCount > 0 ||
      reminderRes.dispatchedEvents.length > 0 ||
      blogRes.publishedCount > 0
    ) {
      console.log(
        `[InternalCron ${minuteKey}] Dispatched ${reminderRes.dispatchedEvents.length} journey trigger(s), ${blastRes.processedCount} scheduled blast(s), published ${blogRes.publishedCount} scheduled blog post(s)${
          blogRes.publishedSlugs.length > 0 ? ` (${blogRes.publishedSlugs.join(', ')})` : ''
        }.`
      )
    }
  } catch (err) {
    console.error('[InternalCron] Tick failed:', err)
  } finally {
    globalForCron.__studioCronRunning = false
  }
}

/**
 * Starts a lightweight in-process 30-second ticker (deduped once per minute in IST)
 * so scheduled journey triggers and email blasts fire reliably in standalone Docker
 * without requiring external crontab configuration.
 */
export function startInternalCronScheduler() {
  if (process.env.NEXT_PHASE === 'phase-production-build') return
  if (process.env.ENABLE_INTERNAL_CRON === 'false') return
  if (process.env.NODE_ENV !== 'production' && process.env.ENABLE_INTERNAL_CRON !== 'true') return
  if (globalForCron.__studioCronStarted) return

  globalForCron.__studioCronStarted = true

  // Initial delayed tick (15s after server boot) + 30s interval so no minute is skipped by timer drift
  const initTimer = setTimeout(() => {
    void runScheduledTick()
  }, 15_000)
  if (typeof initTimer.unref === 'function') initTimer.unref()

  const intervalTimer = setInterval(() => {
    void runScheduledTick()
  }, 30_000)
  if (typeof intervalTimer.unref === 'function') intervalTimer.unref()

  console.log('[InternalCron] Background scheduler armed (IST / Asia/Kolkata minute watcher).')
}
