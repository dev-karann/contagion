import type { Instrumentation } from 'next'
import { logger, serializeError } from '@/lib/logger'

const globalForProcessLoggers = globalThis as unknown as {
  __studioProcessLoggersAttached?: boolean
}

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    logger.info('app.boot', 'Next.js server starting', {
      nodeVersion: process.version,
      nodeEnv: process.env.NODE_ENV,
      port: process.env.PORT || '3000',
      logLevel: process.env.LOG_LEVEL || 'info',
      httpLogging: process.env.LOG_HTTP_REQUESTS !== 'false',
    })

    if (!globalForProcessLoggers.__studioProcessLoggersAttached) {
      globalForProcessLoggers.__studioProcessLoggersAttached = true

      process.on('unhandledRejection', (reason) => {
        logger.error('process', 'Unhandled promise rejection', {
          error: serializeError(reason),
        })
      })

      process.on('uncaughtExceptionMonitor', (err, origin) => {
        logger.error('process', 'Uncaught exception', {
          origin,
          error: serializeError(err),
        })
      })
    }

    const { ensureDatabaseSchema } = await import('@/db/autoMigrate')
    try {
      logger.info('db.boot', 'Ensuring tables, schema, and initial seeds')
      await ensureDatabaseSchema()
      logger.info('db.boot', 'Database schema ready')
    } catch (err) {
      logger.warn('db.boot', 'Schema bootstrap skipped (database not connected)', {
        error: serializeError(err),
      })
    }

    const { startInternalCronScheduler } = await import('@/lib/cronScheduler')
    startInternalCronScheduler()
  }
}

export const onRequestError: Instrumentation.onRequestError = (
  err,
  request,
  context
) => {
  const digest =
    typeof err === 'object' && err !== null && 'digest' in err
      ? String((err as { digest?: unknown }).digest)
      : undefined

  logger.error('next.error', 'Unhandled request error', {
    method: request.method,
    path: request.path,
    routerKind: context.routerKind,
    routePath: context.routePath,
    routeType: context.routeType,
    digest,
    error: serializeError(err),
  })
}
