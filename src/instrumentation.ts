export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { ensureDatabaseSchema } = await import('@/db/autoMigrate')
    try {
      console.log('[Database] Ensuring tables, schema, and initial seeds...')
      await ensureDatabaseSchema()
      console.log('[Database] Schema ready.')
    } catch {
      console.warn('[Database] Schema bootstrap skipped (database not connected).')
    }

    const { startInternalCronScheduler } = await import('@/lib/cronScheduler')
    startInternalCronScheduler()
  }
}
