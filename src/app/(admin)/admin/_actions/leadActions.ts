'use server'

import { db } from '@/db'
import { formSubmissions, readinessBookings, students, formConfigs } from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { eq, desc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { dispatchAllFormNotificationsInternal } from '@/lib/forms/formNotificationDispatcher'
import {
  sanitizeFormPayload,
  mapFormConfigRow,
  getFormConfigInternal,
  resolveReadinessSessionForLead,
  registerReadinessBookingForLead,
} from '@/lib/forms/leadSubmissionService'
import { sendOutboundEmail } from '@/lib/email/emailDispatcher'
import { fetchInternalCampusSettings } from '@/lib/settings/campusSettingsService'
import { getAdminSession } from '@/lib/adminAuth'
import { INITIAL_FORM_CONFIGS, FormConfigItem } from '../(dashboard)/leads/_components/types'
import { computeInitialStudentFee, toTitleCase } from '@/lib/cohortFinance'
import { generateSecureTemporaryPassword } from '@/lib/passwordUtils'
import { dispatchStudentJourneyEvent } from '@/lib/events/journeyDispatcher'
import {
  validateFormFields,
  validateEmail,
  validateIndianPhone,
} from '@/components/ui/form/formValidation'

export interface FormSubmissionItem {
  id: number
  formName: string
  data: Record<string, unknown>
  status: string
  createdAt: Date
}

// No dummy leads - purely real submissions from visitors
const DEMO_LEADS: Array<{
  formName: string
  data: Record<string, unknown>
  status: string
}> = []

/**
 * Fetch all inbound form submissions / leads
 */
export async function getFormSubmissionsAction(): Promise<FormSubmissionItem[]> {
  const session = await getAdminSession()
  if (!session) return []

  try {
    const existing = await db
      .select()
      .from(formSubmissions)
      .orderBy(desc(formSubmissions.createdAt))

    const mapSubmission = (s: typeof existing[0]): FormSubmissionItem => {
      const rawData = (s.data as Record<string, unknown>) || {}
      const fName = String(rawData.firstName || rawData.first_name || '').trim()
      const lName = String(rawData.lastName || rawData.last_name || '').trim()
      const combined = [fName, lName].filter(Boolean).join(' ')
      const resolvedData = {
        ...rawData,
        ...(combined && !rawData.name ? { name: combined } : {}),
      }
      return {
        id: s.id,
        formName: s.formName,
        data: resolvedData,
        status: s.status,
        createdAt: s.createdAt,
      }
    }

    if (existing.length < DEMO_LEADS.length) {
      for (const lead of DEMO_LEADS) {
        const leadEmail = (lead.data as Record<string, unknown>).email
        const alreadyExists = existing.some(
          (e) => (e.data as Record<string, unknown>)?.email === leadEmail
        )
        if (!alreadyExists) {
          await db.insert(formSubmissions).values({
            formName: lead.formName,
            data: lead.data,
            status: lead.status,
          })
        }
      }

      const refreshed = await db
        .select()
        .from(formSubmissions)
        .orderBy(desc(formSubmissions.createdAt))

      return refreshed.map(mapSubmission)
    }

    return existing.map(mapSubmission)
  } catch (err) {
    console.error('Error fetching leads:', err)
    return []
  }
}

/**
 * Update the status of a lead ('new' | 'contacted' | 'closed')
 */
export async function updateLeadStatusAction(id: number, status: string) {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }

    await db
      .update(formSubmissions)
      .set({ status })
      .where(eq(formSubmissions.id, id))

    revalidatePath('/admin/leads')
    revalidatePath('/admin/inbox')
    return { success: true, message: `Lead status updated to ${status}.` }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to update lead status'
    return { success: false, error: msg }
  }
}

export interface SendInquiryReplyParams {
  leadId: number
  toEmail: string
  toName: string
  subject: string
  messageHtml: string
  messageText: string
  markAsContacted?: boolean
}

/**
 * Dispatch an outbound email reply to an inbound lead inquiry,
 * auto-advancing status to 'contacted' and logging reply history.
 */
export async function sendInquiryReplyAction(
  params: SendInquiryReplyParams
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }

    const { leadId, toEmail, toName, subject, messageHtml, messageText, markAsContacted = true } = params

    if (!toEmail || !subject || !messageText) {
      return { success: false, error: 'Recipient email, subject, and message are required.' }
    }

    const emailRes = await sendOutboundEmail({
      to: toEmail,
      subject,
      html: messageHtml,
      text: messageText,
      metadata: { leadId, type: 'inquiry_reply' },
    })

    if (!emailRes.success) {
      return { success: false, error: emailRes.message || 'Failed to dispatch email.' }
    }

    // Record the reply in the submission record and update status
    const [lead] = await db
      .select()
      .from(formSubmissions)
      .where(eq(formSubmissions.id, leadId))
      .limit(1)

    if (lead) {
      const currentData = (lead.data as Record<string, unknown>) || {}
      const existingReplies = Array.isArray(currentData.replyHistory)
        ? (currentData.replyHistory as Array<Record<string, unknown>>)
        : []

      const newReply = {
        id: `reply_${Date.now()}`,
        subject,
        toEmail,
        toName,
        body: messageText,
        sentAt: new Date().toISOString(),
      }

      const { replyDraft: _, ...dataWithoutDraft } = currentData

      await db
        .update(formSubmissions)
        .set({
          status: markAsContacted ? 'contacted' : lead.status,
          data: {
            ...dataWithoutDraft,
            replyHistory: [...existingReplies, newReply],
            lastRepliedAt: new Date().toISOString(),
          },
        })
        .where(eq(formSubmissions.id, leadId))
    }

    try {
      revalidatePath('/admin/inbox')
      revalidatePath('/admin/leads')
    } catch {
      // ignore outside request
    }

    return { success: true }
  } catch (err: unknown) {
    console.error('Error sending inquiry reply:', err)
    const msg = err instanceof Error ? err.message : 'Failed to send reply'
    return { success: false, error: msg }
  }
}

export interface InquiryDraftData {
  subject: string
  bodyText: string
  presetId?: string
  updatedAt: string
}

/**
 * Save an unsent draft reply for an inquiry in lead.data.replyDraft
 */
export async function saveInquiryDraftAction(params: {
  leadId: number
  draft: {
    subject: string
    bodyText: string
    presetId?: string
  }
}): Promise<{ success: boolean; error?: string; savedAt?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }

    const { leadId, draft } = params
    const [lead] = await db
      .select()
      .from(formSubmissions)
      .where(eq(formSubmissions.id, leadId))
      .limit(1)

    if (!lead) {
      return { success: false, error: 'Inquiry not found.' }
    }

    const currentData = (lead.data as Record<string, unknown>) || {}
    const savedAt = new Date().toISOString()
    const draftPayload: InquiryDraftData = {
      subject: draft.subject,
      bodyText: draft.bodyText,
      presetId: draft.presetId || 'custom',
      updatedAt: savedAt,
    }

    await db
      .update(formSubmissions)
      .set({
        data: {
          ...currentData,
          replyDraft: draftPayload,
        },
      })
      .where(eq(formSubmissions.id, leadId))

    try {
      revalidatePath('/admin/inbox')
    } catch {
      // ignore outside request
    }

    return { success: true, savedAt }
  } catch (err: unknown) {
    console.error('Error saving inquiry draft:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to save draft' }
  }
}

/**
 * Discard an unsent draft reply for an inquiry
 */
export async function discardInquiryDraftAction(
  leadId: number
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }

    const [lead] = await db
      .select()
      .from(formSubmissions)
      .where(eq(formSubmissions.id, leadId))
      .limit(1)

    if (!lead) {
      return { success: false, error: 'Inquiry not found.' }
    }

    const currentData = (lead.data as Record<string, unknown>) || {}
    const { replyDraft: _, ...dataWithoutDraft } = currentData

    await db
      .update(formSubmissions)
      .set({
        data: dataWithoutDraft,
      })
      .where(eq(formSubmissions.id, leadId))

    try {
      revalidatePath('/admin/inbox')
    } catch {
      // ignore outside request
    }

    return { success: true }
  } catch (err: unknown) {
    console.error('Error discarding inquiry draft:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to discard draft' }
  }
}

/**
 * Delete a lead submission
 */
export async function deleteLeadAction(id: number) {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }

    await db.delete(formSubmissions).where(eq(formSubmissions.id, id))
    revalidatePath('/admin/leads')
    return { success: true, message: 'Inquiry deleted successfully.' }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to delete lead'
    return { success: false, error: msg }
  }
}

/**
 * Create a new form submission (callable from public website forms)
 */
export async function submitLeadAction(
  formName: string,
  rawFormData: Record<string, unknown>,
  notificationsConfig?: {
    enabled?: boolean
    emailNotificationsEnabled?: boolean
    adminRecipients?: string
    webhookEnabled?: boolean
    webhookUrl?: string
    inAppAlertsEnabled?: boolean
  }
) {
  try {
    const formData = sanitizeFormPayload(rawFormData)

    // 0. Server-side Form Validation
    const activeFormConfig =
      (await getFormConfigBySlugAction(formName).catch(() => null)) ||
      INITIAL_FORM_CONFIGS.find((f) => f.slug === formName || f.id === formName)

    if (activeFormConfig?.fields && activeFormConfig.fields.length > 0) {
      const validationErrors = validateFormFields(
        activeFormConfig.fields,
        formData,
        () => true
      )
      if (Object.keys(validationErrors).length > 0) {
        const firstError = Object.values(validationErrors)[0]
        return {
          success: false,
          error: firstError,
          errors: validationErrors,
        }
      }
    } else {
      // Basic sanity validation if form schema is not available
      if (formData.email && !validateEmail(String(formData.email))) {
        return { success: false, error: 'Please enter a valid email address.' }
      }
      if (formData.phone && !validateIndianPhone(String(formData.phone))) {
        return { success: false, error: 'Please enter a valid 10-digit mobile number.' }
      }
    }

    // 1. Account Creation & Access Request Check
    if (formName === 'create_account' || formName === 'access_request') {
      const email = String(formData.email || '').trim().toLowerCase()
      if (!email || !validateEmail(email)) {
        return {
          success: false,
          error: 'A valid email address is required to create an account.',
        }
      }
      const [existingStudent] = await db
        .select({ id: students.id })
        .from(students)
        .where(eq(students.email, email))
        .limit(1)

      if (existingStudent) {
        return {
          success: false,
          error: 'An account with this email already exists. Please log in instead.',
        }
      }
    }

    // Synthesize full name from first_name and last_name if not provided directly
    const firstName = String(formData.firstName || formData.first_name || '').trim()
    const lastName = String(formData.lastName || formData.last_name || '').trim()
    const computedFullName = [firstName, lastName].filter(Boolean).join(' ')
    if (computedFullName && !formData.name) {
      formData.name = computedFullName
    }

    // Session Resolution & Capacity Guard for Saturday Session Bookings
    if (formName === 'session_booking' || formName === 'saturday_booking') {
      const sessionCheck = await resolveReadinessSessionForLead(formData)
      if (!sessionCheck.ok) {
        return { success: false, error: sessionCheck.error }
      }
    }

    const isStudentAccountForm = formName === 'create_account' || formName === 'access_request'
    let newLead: typeof formSubmissions.$inferSelect | null = null

    // Only record in custom_form_submissions if this is a general inquiry / booking form
    // Student account creations belong strictly to the custom_students Admissions Pipeline
    if (!isStudentAccountForm) {
      const [insertedLead] = await db
        .insert(formSubmissions)
        .values({
          formName,
          data: formData,
          status: 'new',
        })
        .returning()
      newLead = insertedLead
    }

    // 2. Student Registration & Welcome Journey Trigger for create_account
    if (isStudentAccountForm) {
      try {
        const settings = await fetchInternalCampusSettings().catch(() => null)
        const firstName = String(formData.firstName || formData.first_name || '').trim()
        const lastName = String(formData.lastName || formData.last_name || '').trim()
        const fullName = toTitleCase(`${firstName} ${lastName}`.trim() || String(formData.name || 'Candidate'))
        const email = String(formData.email || '').trim().toLowerCase()
        const phone = String(formData.phone || '').trim()
        const linkedin = String(formData.linkedin || '').trim()
        const background = String(formData.background || 'UX and UI designers')
        const hasUiuxAddon =
          formData.hasUiuxAddon === true ||
          formData.hasUiuxAddon === 'true' ||
          formData.hasUiuxAddon === 'on' ||
          formData.hasUiuxAddon === 1
        const uiuxAddonFee = settings?.uiuxAddonFee ?? 20000
        const baseInitialFee = computeInitialStudentFee({
          launchOfferFee: settings?.launchOfferFee,
          hasUiuxAddon,
          uiuxAddonFee,
        })
        const passwordHash = await bcrypt.hash(generateSecureTemporaryPassword(), 10)

        const [newStudent] = await db
          .insert(students)
          .values({
            uuid: crypto.randomUUID(),
            name: fullName,
            email,
            passwordHash,
            phone,
            linkedin,
            background,
            status: 'pending_verification',
            isVerified: false,
            cohortSlug: 'cohort-1',
            creditsEarned: 2000,
            creditEvents: {
              accountCreated: true,
              applicationSubmitted: false,
              readinessBooked: false,
              socialShareCompleted: false,
              socialShares: {
                linkedin: false,
                twitter: false,
                facebook: false,
                instagram: false,
              },
            },
            gatesProgress: {
              gate1_aptitude: true,
              gate2_creative: false,
              gate3_speaking: false,
              gate4_literacy: false,
              gate5_readiness: false,
              gate6_interview: false,
              gate7_technical: false,
              gate8_board: false,
            },
            checklist: {
              hardware: false,
              tools: false,
              attendance: false,
              integrity: false,
            },
            seatConfirmed: false,
            depositPaid: false,
            hasUiuxAddon,
            uiuxAddonFee,
            netPayableFee: baseInitialFee,
            finalFee: baseInitialFee,
            utmSource: String(formData.utm_source || '').trim() || null,
            utmMedium: String(formData.utm_medium || '').trim() || null,
            utmCampaign: String(formData.utm_campaign || '').trim() || null,
            utmTerm: String(formData.utm_term || '').trim() || null,
            utmContent: String(formData.utm_content || '').trim() || null,
            gclid: String(formData.gclid || '').trim() || null,
            gbraid: String(formData.gbraid || '').trim() || null,
            wbraid: String(formData.wbraid || '').trim() || null,
            adgroup: String(formData.adgroup || '').trim() || null,
            keyword: String(formData.keyword || '').trim() || null,
            firstTouchAttribution: (formData.first_touch_attribution as Record<string, unknown>) || null,
            lastTouchAttribution: (formData.last_touch_attribution as Record<string, unknown>) || null,
          })
          .returning({ id: students.id })

        if (newStudent?.id) {
          // Trigger 'welcome' journey event (candidate receives Welcome & ₹2,000 Credit Bonus email via Journey Automations)
          await dispatchStudentJourneyEvent({
            event: 'welcome',
            studentId: newStudent.id,
            metadata: {
              bonusCredits: 2000,
              registeredAt: new Date().toISOString(),
              source: 'dynamic_create_account_form',
            },
          }).catch((err) => {
            console.error('[submitLeadAction] Welcome journey event error:', err)
          })
        }

        try {
          revalidatePath('/admin/students')
        } catch {
          // ignore outside Next request
        }
      } catch (studentErr) {
        console.error('[submitLeadAction] Failed to create student on create_account:', studentErr)
      }
    }

    // Domain Sync: If this is a Saturday session booking, atomically create a record in readinessBookings
    // Note: Do NOT call sendCampusPassInternal here because the configured Website Form email below is the single confirmation email.
    let createdBookingId: number | null = null
    const isSessionForm = formName === 'session_booking' || formName === 'saturday_booking'
    if (isSessionForm) {
      const bookingResult = await registerReadinessBookingForLead(formData)
      if (!bookingResult.ok) {
        if (newLead?.id) {
          await db.delete(formSubmissions).where(eq(formSubmissions.id, newLead.id)).catch(() => {})
        }
        return { success: false, error: bookingResult.error }
      }
      createdBookingId = bookingResult.bookingId
      try {
        revalidatePath('/admin/readiness-sessions')
        revalidatePath('/book-a-session')
      } catch {
        // ignore outside Next request
      }
    }

    // =========================================================================
    // Unified Email, SSRF-Guarded Webhook, In-App Alert & WhatsApp Dispatch
    // =========================================================================
    const isProgrammeGuideForm = formName === 'programme_guide'
    const fullInternalFormConfig =
      (await getFormConfigInternal(formName)) ||
      INITIAL_FORM_CONFIGS.find((f) => f.slug === formName || f.id === formName)

    const { clientEmailDispatched } = await dispatchAllFormNotificationsInternal({
      formName,
      formData,
      formConfig: fullInternalFormConfig,
      notificationsConfig,
      newLeadId: newLead?.id,
      isStudentAccountForm,
      isProgrammeGuideForm,
    })

    // Mark passSent = true once the configured Saturday Session confirmation email is sent
    if (isSessionForm && createdBookingId && clientEmailDispatched) {
      await db
        .update(readinessBookings)
        .set({ passSent: true })
        .where(eq(readinessBookings.id, createdBookingId))
        .catch(() => {})
    }

    try {
      revalidatePath('/admin/leads')
    } catch {
      // Revalidation is a no-op outside Next.js request context
    }
    return { success: true, lead: newLead }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to submit form'
    return { success: false, error: msg }
  }
}

export async function getFormConfigsAction(): Promise<FormConfigItem[]> {
  const session = await getAdminSession()
  if (!session) return []

  try {
    await ensureDatabaseSchema()
    const rows = await db.select().from(formConfigs).orderBy(formConfigs.id)
    if (!rows || rows.length === 0) {
      return INITIAL_FORM_CONFIGS
    }

    // Exclude archived/deleted form records
    const activeDbConfigs = rows.filter((r) => r.status !== 'Archived').map(mapFormConfigRow)
    const archivedSlugs = new Set(rows.filter((r) => r.status === 'Archived').map((r) => r.slug))

    // Ensure core forms from INITIAL_FORM_CONFIGS are present unless explicitly archived/deleted
    const result: FormConfigItem[] = [...activeDbConfigs]
    for (const initForm of INITIAL_FORM_CONFIGS) {
      if (archivedSlugs.has(initForm.slug) || archivedSlugs.has(initForm.id)) {
        continue
      }
      if (!result.some((c) => c.slug === initForm.slug || c.id === initForm.id)) {
        result.push(initForm)
      }
    }

    return result
  } catch (err) {
    console.error('Error fetching form configs:', err)
    return INITIAL_FORM_CONFIGS
  }
}

/**
 * Fetch a single form configuration by slug or id
 */
export async function getFormConfigBySlugAction(
  slugOrId: string
): Promise<FormConfigItem | null> {
  const [config, session] = await Promise.all([
    getFormConfigInternal(slugOrId),
    getAdminSession().catch(() => null),
  ])
  if (!config) return null
  if (session) return config

  // Public visitors only need form schema, submit UI config, and client template — never admin recipients/webhooks
  return {
    ...config,
    adminTemplate: { enabled: false, subject: '', body: '' },
    notifications: {
      enabled: false,
      emailNotificationsEnabled: false,
      adminRecipients: '',
      clientAutoReplyEnabled: false,
      webhookEnabled: false,
      webhookUrl: '',
      inAppAlertsEnabled: false,
    },
  }
}

/**
 * Save / Update a form configuration in the database
 */
export async function saveFormConfigAction(
  config: FormConfigItem
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }

    await ensureDatabaseSchema()

    const existing = await db
      .select({ id: formConfigs.id })
      .from(formConfigs)
      .where(eq(formConfigs.slug, config.slug))
      .limit(1)

    const payload = {
      name: config.name,
      route: config.route,
      description: config.description || '',
      badgeColor: config.badgeColor || 'bg-slate-100 text-slate-700 border-slate-200',
      dotColor: config.dotColor || 'bg-slate-500',
      status: config.status || 'Live',
      fields: (config.fields || []) as unknown as Record<string, unknown>[],
      submitConfig: (config.submitConfig || {}) as unknown as Record<string, unknown>,
      clientTemplate: (config.clientTemplate || {}) as unknown as Record<string, unknown>,
      adminTemplate: (config.adminTemplate || {}) as unknown as Record<string, unknown>,
      notifications: (config.notifications || {}) as unknown as Record<string, unknown>,
      updatedAt: new Date(),
    }

    if (existing.length > 0) {
      await db
        .update(formConfigs)
        .set(payload)
        .where(eq(formConfigs.slug, config.slug))
    } else {
      await db.insert(formConfigs).values({
        slug: config.slug,
        ...payload,
        createdAt: new Date(),
      })
    }

    try {
      revalidatePath('/admin/leads')
      revalidatePath(`/admin/leads/${config.id}`)
      revalidatePath(`/admin/leads/${config.slug}`)
      if (config.route) {
        revalidatePath(config.route)
      }
    } catch {
      // ignore outside request
    }

    return { success: true }
  } catch (err: unknown) {
    console.error('Error saving form config:', err)
    const msg = err instanceof Error ? err.message : 'Failed to save form configuration'
    return { success: false, error: msg }
  }
}

/**
 * Permanently delete or archive a form configuration from the database.
 * Optionally deletes all submissions received for that form.
 */
export async function deleteFormConfigAction(
  slug: string,
  options?: { deleteSubmissions?: boolean }
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }

    await ensureDatabaseSchema()

    if (!slug || slug.trim() === '') {
      return { success: false, error: 'Form slug is required.' }
    }

    const normalizedSlug = slug.trim()

    // 1. Optionally delete associated submissions
    if (options?.deleteSubmissions) {
      await db.delete(formSubmissions).where(eq(formSubmissions.formName, normalizedSlug))
    }

    // 2. Delete from custom_form_configs table
    await db.delete(formConfigs).where(eq(formConfigs.slug, normalizedSlug))

    // 3. If it originated from INITIAL_FORM_CONFIGS, record an Archived tombstone so it stays deleted
    const isCore = INITIAL_FORM_CONFIGS.some((c) => c.slug === normalizedSlug || c.id === normalizedSlug)
    if (isCore) {
      await db
        .insert(formConfigs)
        .values({
          slug: normalizedSlug,
          name: normalizedSlug,
          route: '#',
          status: 'Archived',
          fields: [],
        })
        .onConflictDoUpdate({
          target: formConfigs.slug,
          set: { status: 'Archived', updatedAt: new Date() },
        })
    }

    try {
      revalidatePath('/admin/leads')
      revalidatePath(`/admin/leads/${normalizedSlug}`)
      revalidatePath('/admin/inbox')
    } catch {
      // ignore outside request
    }

    return { success: true }
  } catch (err: unknown) {
    console.error('Error deleting form config:', err)
    const msg = err instanceof Error ? err.message : 'Failed to delete form configuration'
    return { success: false, error: msg }
  }
}

