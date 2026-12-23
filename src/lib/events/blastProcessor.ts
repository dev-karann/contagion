import { db } from '@/db'
import { emailBlasts, formSubmissions, campusSettings } from '@/db/schema'
import { eq, and, lte } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { sendOutboundEmail, type SmtpConfigOverride } from '@/lib/email/emailDispatcher'
import { GLOBAL_VARIABLE_DEFAULTS, interpolateVariables } from '@/lib/globalVariables'
import { getLiveGlobalVariablesMap } from '@/app/(admin)/_actions/variableActions'
import { parseCustomRecipients } from '@/lib/customRecipients'

export async function getInternalSecondarySmtpOverride(): Promise<SmtpConfigOverride | undefined> {
  try {
    const [row] = await db.select().from(campusSettings).limit(1)
    if (row && row.secondarySmtpHost) {
      return {
        host: row.secondarySmtpHost,
        port: row.secondarySmtpPort ?? 587,
        user: row.secondarySmtpUser || '',
        password: row.secondarySmtpPassword || '',
        fromName: row.secondarySmtpFromName || 'Contagion Announcements',
        fromEmail: row.secondarySmtpFromEmail || 'hello@contagion.com',
        secure: row.secondarySmtpSecure ?? false,
      }
    }
  } catch {}
  return undefined
}

export async function executeEmailBlastDispatch(blast: {
  id?: number
  title: string
  subject: string
  htmlContent: string
  audienceFilter: string
  customEmails?: string | null
  sentBy?: string
  smtpChannel?: 'primary' | 'secondary'
}): Promise<number> {
  const isCustomEmailAudience = blast.audienceFilter === 'custom_emails'
  const customRecipients = isCustomEmailAudience
    ? parseCustomRecipients(blast.customEmails)
    : []

  const secondaryOverride =
    blast.smtpChannel === 'secondary' ? await getInternalSecondarySmtpOverride() : undefined

  const liveGlobalVars: Record<string, string> = await getLiveGlobalVariablesMap().catch(() => ({}))
  let sentCount = 0

  if (isCustomEmailAudience) {
    for (const r of customRecipients) {
      const firstName = r.firstName || r.name?.split(' ')[0] || 'there'
      const fullName = r.name || firstName
      const vars: Record<string, string> = {
        ...GLOBAL_VARIABLE_DEFAULTS,
        ...liveGlobalVars,
        first_name: firstName,
        name: fullName,
        full_name: fullName,
        email: r.email,
      }
      const res = await sendOutboundEmail({
        to: r.email,
        subject: interpolateVariables(blast.subject, vars),
        html: interpolateVariables(blast.htmlContent, vars),
        smtpOverride: secondaryOverride,
      }).catch(() => ({ success: false }))
      if (res.success) sentCount++
    }
    return sentCount
  }

  const allSubmissions = await db.select().from(formSubmissions)
  const filtered =
    blast.audienceFilter === 'all'
      ? allSubmissions
      : allSubmissions.filter((s) => s.formName === blast.audienceFilter)

  const seenEmails = new Set<string>()
  for (const sub of filtered) {
    const data = (sub.data as Record<string, unknown>) || {}
    const email = String(data.email || '').trim().toLowerCase()
    if (!email || seenEmails.has(email)) continue
    seenEmails.add(email)

    const firstName = String(data.firstName || data.first_name || data.name || 'there').trim().split(' ')[0]
    const fullName = String(data.name || [data.firstName || data.first_name, data.lastName || data.last_name].filter(Boolean).join(' ') || firstName).trim()
    const vars: Record<string, string> = {
      ...GLOBAL_VARIABLE_DEFAULTS,
      ...liveGlobalVars,
      first_name: firstName,
      name: fullName,
      full_name: fullName,
      email,
      phone: String(data.phone || ''),
    }
    const res = await sendOutboundEmail({
      to: email,
      subject: interpolateVariables(blast.subject, vars),
      html: interpolateVariables(blast.htmlContent, vars),
      smtpOverride: secondaryOverride,
    }).catch(() => ({ success: false }))
    if (res.success) sentCount++
  }

  return sentCount
}

export async function processDueScheduledBlasts(): Promise<{
  processedCount: number
  dispatchedEmails: number
}> {
  try {
    await ensureDatabaseSchema()
    const now = new Date()
    const dueBlasts = await db
      .select()
      .from(emailBlasts)
      .where(and(eq(emailBlasts.status, 'scheduled'), lte(emailBlasts.scheduledAt, now)))

    if (dueBlasts.length === 0) return { processedCount: 0, dispatchedEmails: 0 }

    let totalEmails = 0
    for (const blast of dueBlasts) {
      const sent = await executeEmailBlastDispatch({
        id: blast.id,
        title: blast.title,
        subject: blast.subject,
        htmlContent: blast.htmlContent,
        audienceFilter: blast.audienceFilter,
        customEmails: blast.customEmails,
        sentBy: blast.sentBy || 'System Cron',
        smtpChannel: (blast.smtpChannel as 'primary' | 'secondary') || 'primary',
      })
      totalEmails += sent
      await db
        .update(emailBlasts)
        .set({ status: 'sent', sentAt: new Date(), recipientCount: sent, updatedAt: new Date() })
        .where(eq(emailBlasts.id, blast.id))
    }

    try {
      revalidatePath('/admin/email-templates')
      revalidatePath('/admin/inbox')
    } catch {}

    return { processedCount: dueBlasts.length, dispatchedEmails: totalEmails }
  } catch (err) {
    console.error('[processDueScheduledBlasts] Error:', err)
    return { processedCount: 0, dispatchedEmails: 0 }
  }
}
