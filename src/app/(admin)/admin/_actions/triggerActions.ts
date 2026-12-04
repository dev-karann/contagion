'use server'

import { db } from '@/db'
import { journeyTriggers, emailTemplates, students, cohorts, campusSettings, readinessSessions, type TriggerConditionRule } from '@/db/schema'
import { and, asc, eq, gte, or } from 'drizzle-orm'
import { getTodayStartIst } from '@/lib/sessions/bookingRules'
import { revalidatePath } from 'next/cache'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { sendOutboundEmail } from '@/lib/email/emailDispatcher'
import { sendOutboundWhatsApp } from '@/lib/whatsapp/whatsappDispatcher'
import { checkAndDispatchJourneyReminders } from '@/lib/events/journeyDispatcher'
import { getAdminSession } from '@/lib/adminAuth'
import { GLOBAL_VARIABLE_DEFAULTS } from '@/lib/globalVariables'
import { generateSecureTemporaryPassword } from '@/lib/passwordUtils'
import { prepareFormEmailHtml, htmlToPlainText } from '@/lib/htmlUtils'
import {
  DEFAULT_JOURNEY_TRIGGERS,
  buildDefaultAdminAlertHtml,
  buildDefaultAdminAlertWhatsApp,
  buildDefaultAdminAlertSubject,
} from '@/lib/constants/defaultJourneyTriggers'

export type { TriggerConditionRule }

export interface JourneyTriggerItem {
  id: number
  triggerKey: string
  name: string
  category: 'instant' | 'scheduled'
  description: string | null
  templateId: number | null
  subject: string
  htmlContent: string
  isEnabled: boolean
  sendToCandidate: boolean
  sendToAdmin: boolean
  sendWhatsappCandidate?: boolean
  sendWhatsappAdmin?: boolean
  whatsappContent?: string | null
  whatsappImageUrl?: string | null
  adminRecipients: string | null
  adminSubject?: string | null
  adminHtmlContent?: string | null
  adminWhatsappContent?: string | null
  adminWhatsappImageUrl?: string | null
  adminWhatsappPhone?: string | null
  delayHours: number | null
  cronExpression: string | null
  isSystem: boolean
  conditionRules: TriggerConditionRule[]
  updatedAt: Date
}

/**
 * Fetch all journey triggers (both system and custom data triggers), auto-seeding if table is empty.
 */
export async function getJourneyTriggersAction(): Promise<JourneyTriggerItem[]> {
  const session = await getAdminSession()
  if (!session) return []

  try {
    await ensureDatabaseSchema()
    const existing = await db.select().from(journeyTriggers).orderBy(asc(journeyTriggers.id))
    if (existing.length === 0) {
      for (const t of DEFAULT_JOURNEY_TRIGGERS) {
        await db.insert(journeyTriggers).values({
          triggerKey: t.triggerKey,
          name: t.name,
          category: t.category,
          description: t.description,
          subject: t.subject,
          htmlContent: t.htmlContent,
          isEnabled: true,
          sendToCandidate: t.sendToCandidate,
          sendToAdmin: t.sendToAdmin,
          sendWhatsappCandidate: t.sendWhatsappCandidate ?? false,
          sendWhatsappAdmin: t.sendWhatsappAdmin ?? false,
          whatsappContent: t.whatsappContent || null,
          adminSubject: t.adminSubject || buildDefaultAdminAlertSubject(t.name),
          adminHtmlContent: t.adminHtmlContent || buildDefaultAdminAlertHtml(t.name, t.description),
          adminWhatsappContent: t.adminWhatsappContent || buildDefaultAdminAlertWhatsApp(t.name),
          delayHours: t.delayHours,
          cronExpression: t.cronExpression,
          adminRecipients: 'hello@studioincubator.com',
          isSystem: true,
          conditionRules: [],
        })
      }
      const seeded = await db.select().from(journeyTriggers).orderBy(asc(journeyTriggers.id))
      return seeded.map((s) => ({
        ...s,
        adminSubject: s.adminSubject || buildDefaultAdminAlertSubject(s.name),
        adminHtmlContent: s.adminHtmlContent || buildDefaultAdminAlertHtml(s.name, s.description || undefined),
        adminWhatsappContent: s.adminWhatsappContent || buildDefaultAdminAlertWhatsApp(s.name),
        isSystem: s.isSystem ?? true,
        conditionRules: (s.conditionRules as TriggerConditionRule[]) || [],
      })) as JourneyTriggerItem[]
    }

    const existingKeys = new Set(existing.map((t) => t.triggerKey))
    for (const t of DEFAULT_JOURNEY_TRIGGERS) {
      if (!existingKeys.has(t.triggerKey)) {
        await db.insert(journeyTriggers).values({
          triggerKey: t.triggerKey,
          name: t.name,
          category: t.category,
          description: t.description,
          subject: t.subject,
          htmlContent: t.htmlContent,
          isEnabled: true,
          sendToCandidate: t.sendToCandidate,
          sendToAdmin: t.sendToAdmin,
          sendWhatsappCandidate: t.sendWhatsappCandidate ?? false,
          sendWhatsappAdmin: t.sendWhatsappAdmin ?? false,
          whatsappContent: t.whatsappContent || null,
          adminSubject: t.adminSubject || buildDefaultAdminAlertSubject(t.name),
          adminHtmlContent: t.adminHtmlContent || buildDefaultAdminAlertHtml(t.name, t.description),
          adminWhatsappContent: t.adminWhatsappContent || buildDefaultAdminAlertWhatsApp(t.name),
          delayHours: t.delayHours,
          cronExpression: t.cronExpression,
          adminRecipients: 'hello@studioincubator.com',
          isSystem: true,
          conditionRules: [],
        })
      }
    }

    const updatedList = await db.select().from(journeyTriggers).orderBy(asc(journeyTriggers.id))
    const defaultKeys = new Set(DEFAULT_JOURNEY_TRIGGERS.map((t) => t.triggerKey))
    return updatedList.map((t) => ({
      ...t,
      adminSubject: t.adminSubject || buildDefaultAdminAlertSubject(t.name),
      adminHtmlContent: t.adminHtmlContent || buildDefaultAdminAlertHtml(t.name, t.description || undefined),
      adminWhatsappContent: t.adminWhatsappContent || buildDefaultAdminAlertWhatsApp(t.name),
      isSystem: t.isSystem || defaultKeys.has(t.triggerKey),
      conditionRules: (t.conditionRules as TriggerConditionRule[]) || [],
    })) as JourneyTriggerItem[]
  } catch (err) {
    console.error('[getJourneyTriggersAction] Error:', err)
    return []
  }
}

/**
 * Create a new custom trigger evaluated against candidate data.
 */
export async function createCustomTriggerAction(data: {
  name: string
  triggerKey?: string
  category: 'instant' | 'scheduled'
  description?: string
  subject: string
  htmlContent: string
  templateId?: number | null
  sendToCandidate: boolean
  sendToAdmin: boolean
  sendWhatsappCandidate?: boolean
  sendWhatsappAdmin?: boolean
  whatsappContent?: string
  whatsappImageUrl?: string
  adminRecipients?: string
  adminSubject?: string
  adminHtmlContent?: string
  adminWhatsappContent?: string
  adminWhatsappImageUrl?: string
  adminWhatsappPhone?: string
  delayHours?: number
  cronExpression?: string
  conditionRules: TriggerConditionRule[]
}) {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()
    const cleanName = data.name.trim()
    if (!cleanName) {
      return { success: false, error: 'Trigger name is required.' }
    }
    if (!data.subject.trim()) {
      return { success: false, error: 'Email subject is required.' }
    }
    if (!data.htmlContent.trim()) {
      return { success: false, error: 'Email HTML content is required.' }
    }

    // Generate unique slug
    let key = (data.triggerKey || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '_')
      .replace(/^_+|_+$/g, '')
    if (!key) {
      key = 'custom_' + cleanName.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 30)
    }

    // Ensure uniqueness
    const existing = await db
      .select({ id: journeyTriggers.id })
      .from(journeyTriggers)
      .where(eq(journeyTriggers.triggerKey, key))
      .limit(1)

    if (existing.length > 0) {
      key = `${key}_${Date.now().toString(36)}`
    }

    const [newTrigger] = await db
      .insert(journeyTriggers)
      .values({
        triggerKey: key,
        name: cleanName,
        category: data.category,
        description: data.description?.trim() || 'Custom trigger evaluated on candidate profile data.',
        templateId: data.templateId || null,
        subject: data.subject.trim(),
        htmlContent: data.htmlContent,
        isEnabled: true,
        sendToCandidate: data.sendToCandidate,
        sendToAdmin: data.sendToAdmin,
        sendWhatsappCandidate: data.sendWhatsappCandidate ?? false,
        sendWhatsappAdmin: data.sendWhatsappAdmin ?? false,
        whatsappContent: data.whatsappContent || null,
        whatsappImageUrl: data.whatsappImageUrl || null,
        adminRecipients: data.adminRecipients?.trim() || 'hello@studioincubator.com',
        adminWhatsappImageUrl: data.adminWhatsappImageUrl || null,
        delayHours: data.delayHours ?? 24,
        cronExpression: data.cronExpression?.trim() || '0 10 * * *',
        isSystem: false,
        conditionRules: data.conditionRules || [],
      })
      .returning()

    revalidatePath('/admin/email-templates')
    return {
      success: true,
      trigger: {
        ...newTrigger,
        conditionRules: (newTrigger.conditionRules as TriggerConditionRule[]) || [],
      } as JourneyTriggerItem,
      message: `Custom trigger '${cleanName}' created successfully.`,
    }
  } catch (err: unknown) {
    console.error('[createCustomTriggerAction] Error:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to create custom trigger',
    }
  }
}

/**
 * Delete a custom trigger (system triggers are protected).
 */
export async function deleteCustomTriggerAction(id: number) {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()
    const [existing] = await db
      .select()
      .from(journeyTriggers)
      .where(eq(journeyTriggers.id, id))
      .limit(1)

    if (!existing) {
      return { success: false, error: 'Trigger not found.' }
    }

    if (existing.isSystem) {
      return {
        success: false,
        error: 'Default system triggers cannot be deleted. You can toggle them to Paused instead.',
      }
    }

    await db.delete(journeyTriggers).where(eq(journeyTriggers.id, id))
    revalidatePath('/admin/email-templates')
    return { success: true, message: `Trigger '${existing.name}' deleted successfully.` }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to delete trigger' }
  }
}

/**
 * Update trigger settings, subject, HTML, timing, condition rules, and recipients.
 */
export async function updateJourneyTriggerAction(
  id: number,
  data: {
    name?: string
    description?: string
    subject?: string
    htmlContent?: string
    templateId?: number | null
    isEnabled?: boolean
    sendToCandidate?: boolean
    sendToAdmin?: boolean
    sendWhatsappCandidate?: boolean
    sendWhatsappAdmin?: boolean
    whatsappContent?: string | null
    whatsappImageUrl?: string | null
    adminRecipients?: string
    adminSubject?: string | null
    adminHtmlContent?: string | null
    adminWhatsappContent?: string | null
    adminWhatsappImageUrl?: string | null
    adminWhatsappPhone?: string | null
    delayHours?: number
    cronExpression?: string
    conditionRules?: TriggerConditionRule[]
  }
) {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()
    await db
      .update(journeyTriggers)
      .set({
        ...(data.name !== undefined && { name: data.name.trim() }),
        ...(data.description !== undefined && { description: data.description?.trim() }),
        ...(data.subject !== undefined && { subject: data.subject.trim() }),
        ...(data.htmlContent !== undefined && { htmlContent: data.htmlContent }),
        ...(data.templateId !== undefined && { templateId: data.templateId }),
        ...(data.isEnabled !== undefined && { isEnabled: data.isEnabled }),
        ...(data.sendToCandidate !== undefined && { sendToCandidate: data.sendToCandidate }),
        ...(data.sendToAdmin !== undefined && { sendToAdmin: data.sendToAdmin }),
        ...(data.sendWhatsappCandidate !== undefined && { sendWhatsappCandidate: data.sendWhatsappCandidate }),
        ...(data.sendWhatsappAdmin !== undefined && { sendWhatsappAdmin: data.sendWhatsappAdmin }),
        ...(data.whatsappContent !== undefined && { whatsappContent: data.whatsappContent }),
        ...(data.whatsappImageUrl !== undefined && { whatsappImageUrl: data.whatsappImageUrl }),
        ...(data.adminRecipients !== undefined && { adminRecipients: data.adminRecipients?.trim() }),
        ...(data.adminSubject !== undefined && { adminSubject: data.adminSubject?.trim() }),
        ...(data.adminHtmlContent !== undefined && { adminHtmlContent: data.adminHtmlContent }),
        ...(data.adminWhatsappContent !== undefined && { adminWhatsappContent: data.adminWhatsappContent }),
        ...(data.adminWhatsappImageUrl !== undefined && { adminWhatsappImageUrl: data.adminWhatsappImageUrl }),
        ...(data.adminWhatsappPhone !== undefined && { adminWhatsappPhone: data.adminWhatsappPhone?.trim() }),
        ...(data.delayHours !== undefined && { delayHours: data.delayHours }),
        ...(data.cronExpression !== undefined && { cronExpression: data.cronExpression?.trim() }),
        ...(data.conditionRules !== undefined && { conditionRules: data.conditionRules }),
        updatedAt: new Date(),
      })
      .where(eq(journeyTriggers.id, id))

    revalidatePath('/admin/email-templates')
    return { success: true, message: 'Trigger settings saved.' }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update trigger' }
  }
}

/**
 * Dispatch test email via SMTP with real interpolated dummy data.
 */
export async function sendTestTriggerEmailAction({
  triggerKey,
  recipientEmail,
  customSubject,
  customHtml,
}: {
  triggerKey: string
  recipientEmail: string
  customSubject?: string
  customHtml?: string
}) {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()
    const [trigger] = await db
      .select()
      .from(journeyTriggers)
      .where(eq(journeyTriggers.triggerKey, triggerKey))
      .limit(1)

    if (!trigger && (!customSubject || !customHtml)) {
      return { success: false, error: `Trigger '${triggerKey}' not found and no custom template was provided.` }
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || 'https://www.studioincubator.com'
    const cleanBaseUrl = baseUrl.replace(/\/$/, '')

    // Fetch live campus settings from database
    let campusData: Record<string, string> = {}
    try {
      const [settingsRecord] = await db.select().from(campusSettings).limit(1)
      if (settingsRecord) {
        campusData = {
          studio_hours: settingsRecord.studioHours || 'Monday to Friday, 8:00 am to 5:00 pm',
          enquiries_hours: settingsRecord.enquiriesHours || 'Monday to Friday, 9:00 am to 4:00 pm',
          studio_phone: settingsRecord.deskPhone || '+91 70305 08811',
          studio_whatsapp: settingsRecord.whatsappPhone || '+91 70305 08822',
          studio_email: settingsRecord.supportEmail || 'hello@studioincubator.com',
          support_email: settingsRecord.supportEmail || 'hello@studioincubator.com',
          studio_address: settingsRecord.campusLocation || GLOBAL_VARIABLE_DEFAULTS.studio_address,
          maps_url: settingsRecord.googleMapsUrl || GLOBAL_VARIABLE_DEFAULTS.maps_url,
        }
      }
    } catch (sErr) {
      console.warn('[sendTestTriggerEmailAction] Could not fetch campusSettings:', sErr)
    }

    // Fetch active cohort for live test email pricing & schedule
    let cohortData: Record<string, string> = {}
    let cohortRecord: typeof cohorts.$inferSelect | undefined
    try {
      const [record] = await db
        .select()
        .from(cohorts)
        .where(or(eq(cohorts.status, 'open'), eq(cohorts.slug, 'cohort-1')))
        .limit(1)

      cohortRecord = record
      if (cohortRecord) {
        const formatD = (d: Date | string | null | undefined) => {
          if (!d) return ''
          const dt = typeof d === 'string' ? new Date(d) : d
          return isNaN(dt.getTime())
            ? ''
            : dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
        }

        const balanceDate = cohortRecord.balanceDueDate
          ? formatD(cohortRecord.balanceDueDate)
          : (cohortRecord.startDate ? formatD(new Date(new Date(cohortRecord.startDate).getTime() - 8 * 24 * 60 * 60 * 1000)) : '')

        cohortData = {
          cohort_name: cohortRecord.name || 'Cohort 1',
          standard_fee: `₹${(cohortRecord.standardFee ?? 150000).toLocaleString('en-IN')}`,
          launch_offer_fee: `₹${(cohortRecord.launchOfferFee ?? 130000).toLocaleString('en-IN')}`,
          signup_credit: `${(cohortRecord.accountCreatedCredit ?? 2000).toLocaleString('en-IN')}`,
          assessment_credit: `${(cohortRecord.applicationSubmittedCredit ?? 4000).toLocaleString('en-IN')}`,
          credit_bonus: `₹${(cohortRecord.accountCreatedCredit ?? 2000).toLocaleString('en-IN')}`,
          credits_max: `${(cohortRecord.maxCredits ?? 10000).toLocaleString('en-IN')}`,
          cohort_seats: `${cohortRecord.seatCapacity ?? 12}, in pods of four`,
          deadline_date: formatD(cohortRecord.applicationDeadline) || 'TBA',
          cohort_deadline: formatD(cohortRecord.applicationDeadline) || 'TBA',
          programme_start: formatD(cohortRecord.startDate) || 'TBA',
          cohort_start_date: formatD(cohortRecord.startDate) || 'TBA',
          balance_due_date: balanceDate || 'TBA',
          cohort_balance_due_date: balanceDate || 'TBA',
          programme_dates:
            cohortRecord.startDate && cohortRecord.endDate
              ? `${formatD(cohortRecord.startDate)} to ${formatD(cohortRecord.endDate)}`
              : 'TBA',
        }
      }
    } catch (cErr) {
      console.warn('[sendTestTriggerEmailAction] Could not fetch cohort:', cErr)
    }

    const testBaseFee = cohortRecord?.launchOfferFee ?? cohortRecord?.standardFee ?? 130000
    const testCredits = 6000
    const testScholarship = 10000
    const testFinalFee = Math.max(100000, testBaseFee - testCredits - testScholarship)

    // Fetch upcoming open Saturday session for realistic session variables in tests
    let sessionData: Record<string, string> = {}
    try {
      const [nextSession] = await db
        .select()
        .from(readinessSessions)
        .where(and(eq(readinessSessions.status, 'open'), gte(readinessSessions.date, getTodayStartIst())))
        .orderBy(asc(readinessSessions.date))
        .limit(1)

      if (nextSession) {
        sessionData = {
          session_label: nextSession.label,
          session_time: nextSession.timeSlot || '09:00 AM – 12:00 PM',
          session_date: new Date(nextSession.date).toLocaleDateString('en-IN', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          }),
          pass_code: 'STUDIO-PASS-TEST',
        }
      }
    } catch (sessErr) {
      console.warn('[sendTestTriggerEmailAction] Could not fetch open session:', sessErr)
    }

    const dummyData: Record<string, string> = {
      ...GLOBAL_VARIABLE_DEFAULTS,
      ...campusData,
      ...cohortData,
      ...sessionData,
      first_name: 'Sameer',
      firstName: 'Sameer',
      name: 'Sameer Joshi',
      full_name: 'Sameer Joshi',
      email: recipientEmail,
      phone: '+91 98220 12345',
      credits: '6,000',
      final_fee: testFinalFee.toLocaleString('en-IN'),
      net_fee: testFinalFee.toLocaleString('en-IN'),
      status: 'Selected',
      portal_url: `${cleanBaseUrl}/account`,
      login_url: `${cleanBaseUrl}/log-in`,
      password: generateSecureTemporaryPassword(),
      temp_password: generateSecureTemporaryPassword(),
      assessment_url: `${cleanBaseUrl}/account/assessment`,
      in_progress_step: '5',
      step_number: '5',
      total_steps: '16',
      total_score: '84/100',
      cards_read_count: '5',
    }

    let subject = customSubject || trigger?.subject || 'Studio Incubator Notification'
    let rawHtml = customHtml || trigger?.htmlContent || '<p>Studio Incubator notification content</p>'

    for (const [key, val] of Object.entries(dummyData)) {
      const regex = new RegExp(`{{${key}}}`, 'gi')
      subject = subject.replace(regex, () => val)
      rawHtml = rawHtml.replace(regex, () => val)
    }

    const html = prepareFormEmailHtml({
      body: rawHtml,
      subject,
      studioName: campusData.studio_name || 'Studio Incubator',
      studioAddress: campusData.studio_address || GLOBAL_VARIABLE_DEFAULTS.studio_address,
      studioPhone: campusData.studio_phone || GLOBAL_VARIABLE_DEFAULTS.studio_phone,
      studioEmail: campusData.studio_email || GLOBAL_VARIABLE_DEFAULTS.studio_email,
    })

    const res = await sendOutboundEmail({
      to: recipientEmail,
      subject: `[Test] ${subject}`,
      html,
      text: htmlToPlainText(html),
    })

    return {
      success: res.success,
      message: res.success ? `Test email sent via ${res.driver} to ${recipientEmail}!` : res.message,
    }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Error sending test email' }
  }
}

/**
 * Dispatch a live test WhatsApp message for a trigger to verify copy and variable formatting.
 */
export async function sendTestTriggerWhatsAppAction({
  triggerKey,
  recipientPhone,
  customContent,
  imageUrl,
}: {
  triggerKey: string
  recipientPhone: string
  customContent?: string
  imageUrl?: string | null
}) {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()
    const [trigger] = await db
      .select()
      .from(journeyTriggers)
      .where(eq(journeyTriggers.triggerKey, triggerKey))
      .limit(1)

    if (!trigger && !customContent) {
      return { success: false, error: `Trigger '${triggerKey}' not found.` }
    }

    const rawContent = customContent ?? trigger?.whatsappContent ?? ''
    if (!rawContent.trim()) {
      return { success: false, error: 'Trigger has no WhatsApp message template copy defined.' }
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || 'https://www.studioincubator.com'
    const cleanBaseUrl = baseUrl.replace(/\/$/, '')

    let campusData: Record<string, string> = {}
    try {
      const [settingsRecord] = await db.select().from(campusSettings).limit(1)
      if (settingsRecord) {
        campusData = {
          studio_hours: settingsRecord.studioHours || 'Monday to Friday, 8:00 am to 5:00 pm',
          enquiries_hours: settingsRecord.enquiriesHours || 'Monday to Friday, 9:00 am to 4:00 pm',
          studio_phone: settingsRecord.deskPhone || '+91 70305 08811',
          studio_whatsapp: settingsRecord.whatsappPhone || '+91 70305 08822',
          studio_email: settingsRecord.supportEmail || 'hello@studioincubator.com',
          support_email: settingsRecord.supportEmail || 'hello@studioincubator.com',
          studio_address: settingsRecord.campusLocation || GLOBAL_VARIABLE_DEFAULTS.studio_address,
          maps_url: settingsRecord.googleMapsUrl || GLOBAL_VARIABLE_DEFAULTS.maps_url,
        }
      }
    } catch (sErr) {
      console.warn('[sendTestTriggerWhatsAppAction] Could not fetch campusSettings:', sErr)
    }

    let cohortData: Record<string, string> = {}
    let cohortRecord: typeof cohorts.$inferSelect | undefined
    try {
      const [record] = await db
        .select()
        .from(cohorts)
        .where(or(eq(cohorts.status, 'open'), eq(cohorts.slug, 'cohort-1')))
        .limit(1)

      cohortRecord = record
      if (cohortRecord) {
        const formatD = (d: Date | string | null | undefined) => {
          if (!d) return ''
          const dt = typeof d === 'string' ? new Date(d) : d
          return isNaN(dt.getTime())
            ? ''
            : dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
        }

        const balanceDate = cohortRecord.balanceDueDate
          ? formatD(cohortRecord.balanceDueDate)
          : (cohortRecord.startDate ? formatD(new Date(new Date(cohortRecord.startDate).getTime() - 8 * 24 * 60 * 60 * 1000)) : '')

        cohortData = {
          cohort_name: cohortRecord.name || 'Cohort 1',
          standard_fee: `₹${(cohortRecord.standardFee ?? 150000).toLocaleString('en-IN')}`,
          launch_offer_fee: `₹${(cohortRecord.launchOfferFee ?? 130000).toLocaleString('en-IN')}`,
          signup_credit: `${(cohortRecord.accountCreatedCredit ?? 2000).toLocaleString('en-IN')}`,
          assessment_credit: `${(cohortRecord.applicationSubmittedCredit ?? 4000).toLocaleString('en-IN')}`,
          credit_bonus: `₹${(cohortRecord.accountCreatedCredit ?? 2000).toLocaleString('en-IN')}`,
          credits_max: `${(cohortRecord.maxCredits ?? 10000).toLocaleString('en-IN')}`,
          cohort_seats: `${cohortRecord.seatCapacity ?? 12}, in pods of four`,
          deadline_date: formatD(cohortRecord.applicationDeadline) || 'TBA',
          cohort_deadline: formatD(cohortRecord.applicationDeadline) || 'TBA',
          programme_start: formatD(cohortRecord.startDate) || 'TBA',
          cohort_start_date: formatD(cohortRecord.startDate) || 'TBA',
          balance_due_date: balanceDate || 'TBA',
          cohort_balance_due_date: balanceDate || 'TBA',
          programme_dates:
            cohortRecord.startDate && cohortRecord.endDate
              ? `${formatD(cohortRecord.startDate)} to ${formatD(cohortRecord.endDate)}`
              : 'TBA',
        }
      }
    } catch (cErr) {
      console.warn('[sendTestTriggerWhatsAppAction] Could not fetch cohort:', cErr)
    }

    if (!cohortRecord) {
      cohortData = {
        cohort_name: 'Cohort 1',
        standard_fee: '₹1,50,000',
        launch_offer_fee: '₹1,30,000',
        signup_credit: '2,000',
        assessment_credit: '4,000',
        credit_bonus: '₹2,000',
        credits_max: '10,000',
        cohort_seats: '12, in pods of four',
        deadline_date: '10 Jan 2027',
        cohort_deadline: '10 Jan 2027',
        programme_start: '15 Jan 2027',
        cohort_start_date: '15 Jan 2027',
        balance_due_date: '7 Jan 2027',
        cohort_balance_due_date: '7 Jan 2027',
        programme_dates: '15 Jan 2027 to 15 Apr 2027',
      }
    }

    const testBaseFee = cohortRecord?.launchOfferFee ?? cohortRecord?.standardFee ?? 130000
    const testCredits = 6000
    const testScholarship = 10000
    const testFinalFee = Math.max(100000, testBaseFee - testCredits - testScholarship)

    const dummyData: Record<string, string> = {
      ...GLOBAL_VARIABLE_DEFAULTS,
      ...campusData,
      ...cohortData,
      first_name: 'Sameer',
      firstName: 'Sameer',
      name: 'Sameer Joshi',
      full_name: 'Sameer Joshi',
      last_name: 'Joshi',
      lastName: 'Joshi',
      email: 'sameer.joshi@example.com',
      phone: recipientPhone,
      credits: '₹6,000',
      credit_bonus: '₹2,000',
      final_fee: `₹${testFinalFee.toLocaleString('en-IN')}`,
      net_fee: `₹${testFinalFee.toLocaleString('en-IN')}`,
      status: 'Selected',
      portal_url: `${cleanBaseUrl}/account`,
      login_url: `${cleanBaseUrl}/log-in`,
      assessment_url: `${cleanBaseUrl}/account/assessment`,
      booking_url: `${cleanBaseUrl}/book-a-session`,
      programme_url: `${cleanBaseUrl}/ai-programme`,
      in_progress_step: '5',
      step_number: '5',
      total_steps: '16',
      total_score: '84/100',
      cards_read_count: '5',
    }

    let message = rawContent
    for (const [key, val] of Object.entries(dummyData)) {
      message = message.replace(new RegExp(`{{${key}}}`, 'gi'), String(val))
    }

    const res = await sendOutboundWhatsApp({
      phone: recipientPhone,
      message,
      imageUrl: imageUrl !== undefined ? imageUrl : (trigger?.whatsappImageUrl || undefined),
      metadata: { triggerKey, source: 'test_trigger_modal' },
    })

    return {
      success: res.success,
      message: res.success
        ? `Test WhatsApp dispatched successfully to ${recipientPhone}!`
        : res.error || 'Failed to dispatch test WhatsApp',
    }
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Error sending test WhatsApp',
    }
  }
}

/**
 * Execute follow-up reminder scan manually from Admin dashboard.
 */
export async function runJourneyFollowupScanAction() {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    const res = await checkAndDispatchJourneyReminders({ forceAllCronTimes: true })
    revalidatePath('/admin/notifications')
    revalidatePath('/admin/email-templates')
    return {
      success: true,
      message: `Scanned ${res.checkedCount} candidate dossiers. Dispatched ${res.dispatchedEvents.length} follow-up reminder(s).`,
      dispatched: res.dispatchedEvents,
    }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Error scanning reminders' }
  }
}
