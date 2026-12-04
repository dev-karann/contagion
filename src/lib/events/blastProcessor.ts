import { db } from '@/db'
import { emailBlasts, students, studentActivities, campusSettings } from '@/db/schema'
import { eq, and, lte } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { sendOutboundEmail, type SmtpConfigOverride } from '@/lib/email/emailDispatcher'
import { GLOBAL_VARIABLE_DEFAULTS, interpolateVariables } from '@/lib/globalVariables'
import { getLiveGlobalVariablesMap } from '@/app/(admin)/_actions/variableActions'
import { parseCustomRecipients } from '@/lib/customRecipients'

export async function getInternalSecondarySmtpOverride(): Promise<
  SmtpConfigOverride | undefined
> {
  try {
    const [row] = await db.select().from(campusSettings).limit(1)
    if (row && row.secondarySmtpHost) {
      return {
        host: row.secondarySmtpHost,
        port: row.secondarySmtpPort ?? 587,
        user: row.secondarySmtpUser || '',
        password: row.secondarySmtpPassword || '',
        fromName: row.secondarySmtpFromName || 'Studio Incubator Announcements',
        fromEmail: row.secondarySmtpFromEmail || 'announcements@studioincubator.com',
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
  const allActive = await db.select().from(students).where(eq(students.isSuspended, false))
  const isCustomEmailAudience = blast.audienceFilter === 'custom_emails'
  const customRecipients = isCustomEmailAudience
    ? parseCustomRecipients(blast.customEmails)
    : []

  const secondaryOverride =
    blast.smtpChannel === 'secondary' ? await getInternalSecondarySmtpOverride() : undefined

  let targetStudents: typeof allActive = []
  if (!isCustomEmailAudience) {
    if (blast.audienceFilter === 'all') {
      targetStudents = allActive
    } else if (blast.audienceFilter === 'cohort_1') {
      targetStudents = allActive.filter(
        (s) => s.cohort === 'cohort-1' || s.cohortSlug === 'cohort-1' || s.cohort === 'Cohort 1'
      )
    } else if (blast.audienceFilter === 'pending_verification') {
      targetStudents = allActive.filter((s) => s.status === 'pending_verification')
    } else if (blast.audienceFilter === 'submitted') {
      targetStudents = allActive.filter(
        (s) => s.status === 'submitted' || s.status === 'under_review'
      )
    } else if (blast.audienceFilter === 'selected') {
      targetStudents = allActive.filter((s) => s.status === 'selected')
    } else if (blast.audienceFilter === 'enrolled') {
      targetStudents = allActive.filter((s) => s.status === 'enrolled')
    } else if (blast.audienceFilter === 'on_hold') {
      targetStudents = allActive.filter((s) => s.status === 'on_hold')
    } else {
      targetStudents = allActive
    }
  }

  let sentCount = 0
  const liveGlobalVars: Record<string, string> = await getLiveGlobalVariablesMap().catch(
    () => ({})
  )

  if (isCustomEmailAudience) {
    for (const r of customRecipients) {
      const matchingStudent = allActive.find(
        (s) => s.email && s.email.toLowerCase() === r.email.toLowerCase()
      )

      const firstName =
        matchingStudent?.name?.split(' ')[0] ||
        r.firstName ||
        r.name?.split(' ')[0] ||
        'Member'
      const fullName = matchingStudent?.name || r.name || 'Member'

      const vars: Record<string, string> = {
        ...GLOBAL_VARIABLE_DEFAULTS,
        ...liveGlobalVars,
        first_name: firstName,
        name: fullName,
        full_name: fullName,
        email: r.email,
        phone: matchingStudent?.phone || '',
        credits: matchingStudent?.creditsEarned
          ? matchingStudent.creditsEarned.toLocaleString('en-IN')
          : '2,000',
        final_fee: matchingStudent?.finalFee
          ? matchingStudent.finalFee.toLocaleString('en-IN')
          : '1,48,000',
        net_fee: matchingStudent?.netPayableFee
          ? matchingStudent.netPayableFee.toLocaleString('en-IN')
          : '1,48,000',
        cohort_name: matchingStudent?.cohort || liveGlobalVars.cohort_name || 'Cohort 1',
        status: matchingStudent?.status || 'Active',
        deadline_date: 'TBA',
        portal_url: matchingStudent
          ? liveGlobalVars.portal_url || 'https://www.studioincubator.com/account'
          : liveGlobalVars.site_url || 'https://www.studioincubator.com',
        assessment_url: matchingStudent
          ? liveGlobalVars.assessment_url || 'https://www.studioincubator.com/account/assessment'
          : liveGlobalVars.site_url
          ? `${liveGlobalVars.site_url}/apply`
          : 'https://www.studioincubator.com/apply',
        total_score: matchingStudent
          ? String((matchingStudent as Record<string, unknown>).assessmentScore || 80)
          : '80',
        ...(r.variables || {}),
      }

      const subj = interpolateVariables(blast.subject, vars)
      const html = interpolateVariables(blast.htmlContent, vars)

      const res = await sendOutboundEmail({
        to: r.email,
        subject: subj,
        html,
        text: html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
        smtpOverride: secondaryOverride,
        metadata: {
          blastTitle: blast.title,
          customRecipient: r.email,
          matchedStudentId: matchingStudent?.id,
        },
      })

      if (res.success) {
        sentCount++
        if (matchingStudent) {
          await db.insert(studentActivities).values({
            studentId: matchingStudent.id,
            eventType: 'email_blast',
            title: `Broadcast: ${blast.title}`,
            message: `Subject: ${subj}`,
            isRead: false,
            dispatchedToWebhook: false,
            dispatchedToEmail: true,
          })
        }
      }
    }
  } else {
    for (const s of targetStudents) {
      if (!s.email) continue

      const firstName = s.name?.split(' ')[0] || 'Candidate'
      const vars: Record<string, string> = {
        ...GLOBAL_VARIABLE_DEFAULTS,
        ...liveGlobalVars,
        first_name: firstName,
        name: s.name || 'Candidate',
        full_name: s.name || 'Candidate',
        email: s.email,
        phone: s.phone || '',
        credits: (s.creditsEarned || 2000).toLocaleString('en-IN'),
        final_fee: (s.finalFee || 148000).toLocaleString('en-IN'),
        net_fee: (s.netPayableFee || 148000).toLocaleString('en-IN'),
        cohort_name: s.cohort || liveGlobalVars.cohort_name || 'Cohort 1',
        status: s.status || 'Active',
        deadline_date: 'TBA',
        portal_url: liveGlobalVars.portal_url || 'https://www.studioincubator.com/account',
        assessment_url:
          liveGlobalVars.assessment_url || 'https://www.studioincubator.com/account/assessment',
        total_score: String((s as Record<string, unknown>).assessmentScore || 80),
      }

      const subj = interpolateVariables(blast.subject, vars)
      const html = interpolateVariables(blast.htmlContent, vars)

      const res = await sendOutboundEmail({
        to: s.email,
        subject: subj,
        html,
        text: html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
        smtpOverride: secondaryOverride,
        metadata: { blastTitle: blast.title, studentId: s.id },
      })

      if (res.success) {
        sentCount++
        await db.insert(studentActivities).values({
          studentId: s.id,
          eventType: 'email_blast',
          title: `Broadcast: ${blast.title}`,
          message: `Subject: ${subj}`,
          isRead: false,
          dispatchedToWebhook: false,
          dispatchedToEmail: true,
        })
      }
    }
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

    if (dueBlasts.length === 0) {
      return { processedCount: 0, dispatchedEmails: 0 }
    }

    let totalEmails = 0

    for (const b of dueBlasts) {
      const sentCount = await executeEmailBlastDispatch({
        id: b.id,
        title: b.title,
        subject: b.subject,
        htmlContent: b.htmlContent,
        audienceFilter: b.audienceFilter,
        customEmails: b.customEmails,
        sentBy: b.sentBy || 'Scheduled Cron Dispatcher',
      })

      totalEmails += sentCount

      await db
        .update(emailBlasts)
        .set({
          status: 'sent',
          sentAt: new Date(),
          recipientCount: sentCount,
          updatedAt: new Date(),
        })
        .where(eq(emailBlasts.id, b.id))
    }

    try {
      revalidatePath('/admin/inbox')
      revalidatePath('/admin/email-templates')
    } catch {}

    return { processedCount: dueBlasts.length, dispatchedEmails: totalEmails }
  } catch (err) {
    console.error('[processDueScheduledBlasts] Error:', err)
    return { processedCount: 0, dispatchedEmails: 0 }
  }
}
