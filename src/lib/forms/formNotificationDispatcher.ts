import { db } from '@/db'
import { cohorts, formSubmissions } from '@/db/schema'
import { eq, or } from 'drizzle-orm'
import { sendOutboundEmail } from '@/lib/email/emailDispatcher'
import { sendOutboundWhatsApp } from '@/lib/whatsapp/whatsappDispatcher'
import { fetchInternalCampusSettings } from '@/lib/settings/campusSettingsService'
import { createAdminNotificationInternal } from '@/lib/notifications/adminNotificationService'
import { isAllowedExternalUrl } from '@/lib/security/urlGuard'
import { GLOBAL_VARIABLE_DEFAULTS } from '@/lib/globalVariables'
import {
  resolveDocumentVariablesForRecipient,
  generateExpiringDocumentLink,
  type GeneratedLinkResult,
} from '@/lib/documents/documentService'
import { normalizeDocumentSlugKey } from '@/lib/documents/documentVariables'
import {
  buildTrackingSummaryHtml,
  buildTrackingSummaryText,
  templateUsesTrackingTableToken,
  injectHtmlSectionBeforeBodyClose,
} from '@/lib/analytics/trackingSummaryHtml'
import type { FormConfigItem } from '@/app/(admin)/admin/(dashboard)/leads/_components/types'
import {
  prepareFormEmailHtml,
  htmlToPlainText,
  hasHtmlMarkup,
  isCompleteHtmlDocument,
} from '@/lib/htmlUtils'

const INTERNAL_ADMIN_TABLE_OMIT_KEYS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'gclid',
  'gbraid',
  'wbraid',
  'fbclid',
  'msclkid',
  'ttclid',
  'adgroup',
  'keyword',
  'first_touch_attribution',
  'last_touch_attribution',
  'session_time',
  'session_date',
  'booking_id',
])

/**
 * Server-only form notification orchestrator (never export directly from a 'use server' file).
 * Handles candidate auto-reply emails, admin email alerts, in-app notifications, SSRF-guarded webhooks,
 * and WhatsApp dispatches with live database variable resolution.
 */
export async function dispatchAllFormNotificationsInternal(params: {
  formName: string
  formData: Record<string, unknown>
  formConfig?: FormConfigItem | null
  notificationsConfig?: {
    enabled?: boolean
    emailNotificationsEnabled?: boolean
    adminRecipients?: string
    webhookEnabled?: boolean
    webhookUrl?: string
    inAppAlertsEnabled?: boolean
  }
  newLeadId?: number
  isStudentAccountForm: boolean
  isProgrammeGuideForm: boolean
}): Promise<{ clientEmailDispatched: boolean }> {
  const {
    formName,
    formData,
    formConfig,
    notificationsConfig,
    newLeadId,
    isStudentAccountForm,
    isProgrammeGuideForm,
  } = params

  let clientEmailDispatched = false

  try {
    const settings = await fetchInternalCampusSettings().catch(() => null)
    const rawSiteUrl =
      process.env.NEXT_PUBLIC_SERVER_URL ||
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.APP_URL ||
      'https://www.studioincubator.com'
    const cleanBaseUrl = rawSiteUrl.replace(/\/$/, '')

    // Load active cohort dynamically for accurate fee/date placeholders
    let cohortVars: Record<string, string> = {}
    try {
      const [cohortRecord] = await db
        .select()
        .from(cohorts)
        .where(or(eq(cohorts.status, 'open'), eq(cohorts.slug, 'cohort-1')))
        .limit(1)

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
          : cohortRecord.startDate
            ? formatD(new Date(new Date(cohortRecord.startDate).getTime() - 8 * 24 * 60 * 60 * 1000))
            : ''

        cohortVars = {
          cohort_name: cohortRecord.name || 'Cohort 1',
          standard_fee: `₹${(cohortRecord.standardFee ?? 150000).toLocaleString('en-IN')}`,
          launch_offer_fee: `₹${(cohortRecord.launchOfferFee ?? 130000).toLocaleString('en-IN')}`,
          signup_credit: `${(cohortRecord.accountCreatedCredit ?? 2000).toLocaleString('en-IN')}`,
          application_credit: `${(cohortRecord.applicationSubmittedCredit ?? 4000).toLocaleString('en-IN')}`,
          readiness_session_credit: `${(cohortRecord.readinessSessionCredit ?? 2000).toLocaleString('en-IN')}`,
          session_credit: `${(cohortRecord.readinessSessionCredit ?? 2000).toLocaleString('en-IN')}`,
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
    } catch (cohortErr) {
      console.warn('[formNotificationDispatcher] Could not fetch cohort:', cohortErr)
    }

    const resolveAbsUrl = (pathOrUrl: string | undefined, fallback: string) => {
      if (!pathOrUrl) return fallback
      return pathOrUrl.startsWith('http')
        ? pathOrUrl
        : `${cleanBaseUrl}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`
    }

    const liveTrackingTableHtml = buildTrackingSummaryHtml(formData)
    const liveTrackingSummaryText = buildTrackingSummaryText(formData)

    const settingsVars: Record<string, string> = {
      ...GLOBAL_VARIABLE_DEFAULTS,
      ...cohortVars,
      // Prevent sample GLOBAL_VARIABLE_DEFAULTS attribution placeholders from leaking into live emails
      utm_source: '',
      utm_medium: '',
      utm_campaign: '',
      utm_term: '',
      utm_content: '',
      gclid: '',
      gbraid: '',
      wbraid: '',
      fbclid: '',
      msclkid: '',
      ttclid: '',
      adgroup: '',
      keyword: '',
      form_origin: '',
      form_route: '',
      // Candidate email / WhatsApp never receive internal admin tracking table tokens
      tracking_table_html: '',
      trackingTableHtml: '',
      studio_phone: settings?.deskPhone || GLOBAL_VARIABLE_DEFAULTS.studio_phone,
      studio_mobile: settings?.deskPhone || GLOBAL_VARIABLE_DEFAULTS.studio_mobile,
      desk_phone: settings?.deskPhone || GLOBAL_VARIABLE_DEFAULTS.desk_phone,
      studio_whatsapp: settings?.whatsappPhone || GLOBAL_VARIABLE_DEFAULTS.studio_whatsapp,
      whatsapp_phone: settings?.whatsappPhone || GLOBAL_VARIABLE_DEFAULTS.whatsapp_phone,
      studio_email: settings?.supportEmail || GLOBAL_VARIABLE_DEFAULTS.studio_email,
      support_email: settings?.supportEmail || GLOBAL_VARIABLE_DEFAULTS.support_email,
      studio_name: settings?.instituteLegalName || GLOBAL_VARIABLE_DEFAULTS.studio_name,
      institute_name: settings?.instituteLegalName || GLOBAL_VARIABLE_DEFAULTS.institute_name,
      studio_address: settings?.campusLocation || GLOBAL_VARIABLE_DEFAULTS.studio_address,
      campus_location: settings?.campusLocation || GLOBAL_VARIABLE_DEFAULTS.campus_location,
      landmark_notice: settings?.landmarkNotice || GLOBAL_VARIABLE_DEFAULTS.landmark_notice,
      maps_url: settings?.googleMapsUrl || GLOBAL_VARIABLE_DEFAULTS.maps_url,
      google_maps_url: settings?.googleMapsUrl || GLOBAL_VARIABLE_DEFAULTS.google_maps_url,
      studio_hours: settings?.studioHours || GLOBAL_VARIABLE_DEFAULTS.studio_hours,
      enquiries_hours: settings?.enquiriesHours || GLOBAL_VARIABLE_DEFAULTS.enquiries_hours,
      site_url: cleanBaseUrl,
      booking_url: `${cleanBaseUrl}/book-a-session`,
      programme_url: `${cleanBaseUrl}/ai-programme`,
      portal_url: `${cleanBaseUrl}/log-in`,
      login_url: `${cleanBaseUrl}/log-in`,
      privacy_url: resolveAbsUrl(settings?.privacyUrl, `${cleanBaseUrl}/privacy`),
      terms_url: resolveAbsUrl(settings?.termsUrl, `${cleanBaseUrl}/terms`),
      linkedin_url: settings?.linkedinUrl || GLOBAL_VARIABLE_DEFAULTS.linkedin_url,
      instagram_url: settings?.instagramUrl || GLOBAL_VARIABLE_DEFAULTS.instagram_url,
      facebook_url: settings?.facebookUrl || GLOBAL_VARIABLE_DEFAULTS.facebook_url,
      youtube_url: settings?.youtubeUrl || '',
      twitter_url: settings?.twitterUrl || '',
      year: String(new Date().getFullYear()),
    }

    if (!formData.form_name && formConfig?.name) {
      formData.form_name = formConfig.name
    }

    const interpolateText = (text: string): string => {
      if (!text) return ''
      let res = text

      // Normalize relative email-assets if pasted into template
      res = res
        .replace(/\.\.\/email-assets\//g, '/email-assets/')
        .replace(/src=["']email-assets\//g, 'src="/email-assets/')

      // 1. Submitter / DB-resolved fields take highest priority
      Object.entries(formData).forEach(([k, v]) => {
        if (v !== undefined && v !== null && typeof v !== 'object' && String(v) !== '$undefined') {
          const val = String(v)
          res = res.replace(new RegExp(`{{${k}}}`, 'gi'), () => val)
        }
      })

      const firstName = String(
        formData.firstName ||
          formData.first_name ||
          (formData.name ? String(formData.name).trim().split(/\s+/)[0] : '') ||
          ''
      )
      const lastName = String(formData.lastName || formData.last_name || '')
      const fullName =
        `${firstName} ${lastName}`.trim() || String(formData.name || firstName || 'Candidate')
      const phone = String(formData.phone || formData.mobile || formData.whatsapp || '').trim()

      const now = new Date()
      const formattedSubmittedAt = now.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })

      const derivedVars: Record<string, string> = {
        first_name: firstName,
        firstName,
        last_name: lastName,
        lastName,
        name: fullName,
        full_name: fullName,
        phone,
        mobile: phone,
        submitted_at: formattedSubmittedAt,
        submittedAt: formattedSubmittedAt,
      }
      if (formData.background) derivedVars.background = String(formData.background)
      if (formData.topic) derivedVars.topic = String(formData.topic)
      if (formData.message) derivedVars.message = String(formData.message)
      if (formData.replyMethod) {
        derivedVars.replyMethod = String(formData.replyMethod)
        derivedVars.reply_method = String(formData.replyMethod)
      }

      for (const [k, v] of Object.entries(derivedVars)) {
        res = res.replace(new RegExp(`{{${k}}}`, 'gi'), () => v)
      }

      // 2. Fallback to live studio / cohort defaults
      Object.entries(settingsVars).forEach(([k, v]) => {
        res = res.replace(new RegExp(`{{${k}}}`, 'gi'), () => v)
      })

      // 3. Clean up unpopulated tracking variables so raw braces don't leak
      const TRACKING_CLEANUP_KEYS = [
        'utm_source',
        'utm_medium',
        'utm_campaign',
        'utm_term',
        'utm_content',
        'gclid',
        'gbraid',
        'wbraid',
        'adgroup',
        'keyword',
        'form_origin',
        'form_route',
      ]
      TRACKING_CLEANUP_KEYS.forEach((tk) => {
        res = res.replace(new RegExp(`{{${tk}}}`, 'gi'), '')
      })

      return res
    }

    const submitterEmail = formData.email ? String(formData.email).trim() : ''
    const submitterPhone = String(formData.phone || formData.mobile || formData.whatsapp || '').trim()
    const submitterName = formData.name
      ? String(formData.name).trim()
      : formData.firstName
        ? `${String(formData.firstName).trim()} ${String(formData.lastName || '').trim()}`.trim()
        : 'Submitter'

    // Cache expiring document links per slug across pre-generation, email, and WhatsApp in this submission
    const issuedDocumentLinks = new Map<string, GeneratedLinkResult>()

    // Pre-generate expiring link on programme_guide submissions
    if (isProgrammeGuideForm) {
      try {
        const docLink = await generateExpiringDocumentLink({
          documentSlug: 'programme_guide',
          recipientEmail: submitterEmail,
          recipientPhone: submitterPhone,
          recipientName: submitterName,
          leadId: newLeadId,
          source: `form_${formName}`,
        })
        if (docLink?.token) {
          issuedDocumentLinks.set(normalizeDocumentSlugKey('programme_guide'), docLink)
          const triggerUrl = `${cleanBaseUrl}/api/documents/trigger-dispatch?token=${docLink.token}`
          formData.downloadToken = docLink.token
          formData.downloadUrl = docLink.url
          formData.programme_guide_url = docLink.url
          formData.programme_guide_trigger_url = triggerUrl
          formData.triggerDispatchUrl = triggerUrl
          formData.downloadExpiresAt = docLink.expiresAt.toISOString()

          if (newLeadId) {
            await db
              .update(formSubmissions)
              .set({ data: formData })
              .where(eq(formSubmissions.id, newLeadId))
          }
        }
      } catch (linkErr) {
        console.error('[formNotificationDispatcher] Failed to pre-generate programme_guide link:', linkErr)
      }
    }

    // 1. Client Confirmation / Auto-Reply Email
    if (
      !isStudentAccountForm &&
      !isProgrammeGuideForm &&
      formConfig?.clientTemplate?.enabled !== false &&
      submitterEmail
    ) {
      const rawSubject =
        formConfig?.clientTemplate?.subject ||
        'Thank you for contacting {{studio_name}}, {{first_name}}'
      const rawBody =
        formConfig?.clientTemplate?.body ||
        'Hi {{name}},\n\nThank you for reaching out to {{studio_name}}. We have received your inquiry and our team will get back to you shortly.\n\nWarm regards,\n{{studio_name}} Team'

      let resolvedBody = await resolveDocumentVariablesForRecipient({
        text: rawBody,
        recipientEmail: submitterEmail,
        recipientPhone: submitterPhone,
        recipientName: submitterName,
        leadId: newLeadId,
        source: `form_${formName}`,
        linkCache: issuedDocumentLinks,
      })

      const subject = interpolateText(rawSubject)
      resolvedBody = interpolateText(resolvedBody)

      const htmlBody = prepareFormEmailHtml({
        body: resolvedBody,
        subject,
        studioName: settingsVars.studio_name,
        studioAddress: settingsVars.studio_address,
        studioPhone: settingsVars.studio_phone,
        studioEmail: settingsVars.studio_email,
      })

      const plainText = htmlToPlainText(htmlBody) || resolvedBody

      const emailRes = await sendOutboundEmail({
        to: submitterEmail,
        subject,
        html: htmlBody,
        text: plainText,
        metadata: { formName, leadId: newLeadId },
      }).catch((err) => {
        console.error('[formNotificationDispatcher] Client confirmation email dispatch failed:', err)
        return { success: false }
      })

      if (emailRes?.success) {
        clientEmailDispatched = true
      }
    }

    // 2. Admin Notification Email (single dispatch, prevents duplicate admin alert emails)
    const adminRecipient =
      formConfig?.adminTemplate?.targetRecipient ||
      notificationsConfig?.adminRecipients ||
      settings?.supportEmail ||
      'hello@studioincubator.com'

    const shouldSendAdminEmail =
      !isStudentAccountForm &&
      (formConfig?.adminTemplate
        ? formConfig.adminTemplate.enabled !== false
        : Boolean(notificationsConfig?.emailNotificationsEnabled))

    if (shouldSendAdminEmail && adminRecipient) {
      const rawAdminSubject =
        formConfig?.adminTemplate?.subject || `[New ${formName.replace(/_/g, ' ')}] {{name}}`
      const rawAdminBody =
        formConfig?.adminTemplate?.body || `New ${formName.replace(/_/g, ' ')} inquiry received.`

      const hasExplicitTrackingToken = templateUsesTrackingTableToken(rawAdminBody)
      const autoTrackingHtml = hasExplicitTrackingToken ? '' : liveTrackingTableHtml
      const autoTrackingText = hasExplicitTrackingToken ? '' : liveTrackingSummaryText

      const adminSubject = interpolateText(rawAdminSubject)
      const preAdminBody = hasExplicitTrackingToken
        ? rawAdminBody.replace(/\{\{\s*(?:tracking_table_html|trackingTableHtml)\s*\}\}/gi, () => liveTrackingTableHtml)
        : rawAdminBody
      const adminResolvedBody = interpolateText(preAdminBody)

      const tableRows = Object.entries(formData)
        .filter(([k, v]) => {
          if (k.startsWith('step') || INTERNAL_ADMIN_TABLE_OMIT_KEYS.has(k)) return false
          if (v === undefined || v === null || v === '') return false
          return typeof v !== 'object'
        })
        .map(
          ([k, v]) => `
            <tr>
              <td style="padding: 8px 12px; border-bottom: 1px solid #edf2f7; font-weight: 600; color: #4a5568; font-size: 13px; text-transform: capitalize; width: 35%;">${k.replace(/_/g, ' ')}</td>
              <td style="padding: 8px 12px; border-bottom: 1px solid #edf2f7; color: #1a202c; font-size: 13px;">${String(v)}</td>
            </tr>
          `
        )
        .join('')

      const leadSummaryTableHtml = tableRows
        ? `<table style="width: 100%; border-collapse: collapse; margin-top: 14px; background: #f8fafc; border-radius: 8px; overflow: hidden;">${tableRows}</table>`
        : ''

      let adminHtmlBody: string
      if (isCompleteHtmlDocument(adminResolvedBody)) {
        adminHtmlBody = injectHtmlSectionBeforeBodyClose(adminResolvedBody, autoTrackingHtml)
      } else if (hasHtmlMarkup(adminResolvedBody)) {
        adminHtmlBody = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;padding:16px;background:#f4f4f4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
          <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;border:1px solid #e8effb;overflow:hidden;">
            <div style="padding:24px 28px;">${adminResolvedBody}${leadSummaryTableHtml}${autoTrackingHtml}</div>
          </div></body></html>`
      } else {
        adminHtmlBody = `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e8effb; overflow: hidden;">
            <div style="background: #132855; padding: 20px 28px; border-bottom: 3px solid #fffc6a;">
              <span style="font-size: 16px; font-weight: 800; color: #ffffff;">Studio Incubator — Inbound Lead</span>
            </div>
            <div style="padding: 24px 28px;">
              <h3 style="margin: 0 0 12px; color: #132855; font-size: 17px;">${adminSubject}</h3>
              <p style="margin: 0 0 16px; font-size: 14px; color: #4a5568; white-space: pre-wrap;">${adminResolvedBody}</p>
              ${leadSummaryTableHtml}
              ${autoTrackingHtml}
            </div>
            <div style="background: #f1f5f9; padding: 14px 28px; border-top: 1px solid #e8effb; font-size: 12px; color: #64748b;">
              Submitted on ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} · Form: <strong>${formName}</strong>
            </div>
          </div>
        `
      }

      await sendOutboundEmail({
        to: adminRecipient,
        subject: adminSubject,
        html: adminHtmlBody,
        text: `${htmlToPlainText(adminResolvedBody) || adminResolvedBody}\n\nSubmitted: ${submitterName} (${submitterEmail || submitterPhone})${autoTrackingText}`,
        metadata: { formName, leadId: newLeadId },
      }).catch((err) => {
        console.error('[formNotificationDispatcher] Admin notification email dispatch failed:', err)
      })
    }

    // 3. Single In-App Notification Alert
    const isSessionForm = formName === 'session_booking' || formName === 'saturday_booking'
    await createAdminNotificationInternal({
      type: isSessionForm ? 'session_booking' : 'lead_submission',
      title: isSessionForm
        ? `[Saturday Booking] ${submitterName} reserved ${String(formData.session_label || 'Saturday session')}`
        : `[New Lead] ${submitterName} submitted ${formName.replace(/_/g, ' ')}`,
      message: `${submitterEmail ? `${submitterEmail} · ` : ''}${String(formData.topic || formData.message || formData.background || '').slice(0, 100)}`,
      link: isSessionForm ? '/admin/readiness-sessions' : `/admin/inbox?form=${formName}`,
    }).catch(() => {})

    // 4. Outbound Webhook Dispatch (SSRF-guarded with isAllowedExternalUrl)
    if (
      notificationsConfig?.enabled &&
      notificationsConfig?.webhookEnabled &&
      notificationsConfig?.webhookUrl &&
      isAllowedExternalUrl(notificationsConfig.webhookUrl)
    ) {
      fetch(notificationsConfig.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'form_submission.created',
          formName,
          data: formData,
          timestamp: new Date().toISOString(),
        }),
      }).catch((err) => console.error('[formNotificationDispatcher] Webhook dispatch failed:', err))
    }

    // 5. Automated WhatsApp Dispatches
    const notifications = formConfig?.notifications as Record<string, unknown> | undefined
    const whatsappCandidateEnabled =
      notifications?.sendWhatsappCandidate !== false &&
      notifications?.whatsappCandidateEnabled !== false
    const whatsappAdminEnabled =
      notifications?.sendWhatsappAdmin !== false &&
      notifications?.whatsappAdminAlertEnabled !== false

    if (submitterPhone && whatsappCandidateEnabled) {
      const rawCandidateWa =
        (notifications?.whatsappCandidateMessage as string) ||
        (isSessionForm
          ? `Hi {{first_name}}! Your Saturday Readiness Session spot for *{{session_label}}* ({{session_time}}) is confirmed at Studio Incubator Pune. Pass Code: *{{pass_code}}*.`
          : `Hi {{name}}! Thank you for contacting Studio Incubator. We have received your inquiry for *${formName.replace(/_/g, ' ')}* and our admissions team will connect with you shortly.`)
      let candidateWaText = await resolveDocumentVariablesForRecipient({
        text: rawCandidateWa,
        recipientEmail: submitterEmail,
        recipientPhone: submitterPhone,
        recipientName: submitterName,
        leadId: newLeadId,
        source: `form_${formName}`,
        linkCache: issuedDocumentLinks,
      })
      candidateWaText = interpolateText(candidateWaText)

      sendOutboundWhatsApp({
        phone: submitterPhone,
        message: candidateWaText,
        imageUrl: (notifications?.whatsappCandidateImageUrl as string) || undefined,
        metadata: { formName, leadId: newLeadId, recipient: 'candidate' },
      }).catch((err) => {
        console.error('[formNotificationDispatcher] Submitter WhatsApp dispatch failed:', err)
      })
    }

    if (whatsappAdminEnabled && settings?.whatsappAdminAlertsEnabled !== false) {
      const adminAlertPhone =
        (notifications?.whatsappAdminPhone as string) ||
        settings?.whatsappAdminAlertPhone ||
        '+91 70305 08822'

      const rawAdminWa =
        (notifications?.whatsappAdminMessage as string) ||
        `🚨 *New Form Lead Received!*\n\nForm: *${formName.replace(/_/g, ' ').toUpperCase()}*\nName: *${submitterName}*\nPhone: ${submitterPhone || 'Not provided'}\nEmail: ${submitterEmail || 'Not provided'}\nDetails: ${String(formData.session_label || formData.topic || formData.message || formData.background || 'Inbound inquiry').slice(0, 150)}\n\n👉 View in Admin Console: https://www.studioincubator.com/admin/${isSessionForm ? 'readiness-sessions' : `inbox?form=${formName}`}`
      const adminAlertWaText = interpolateText(rawAdminWa)

      sendOutboundWhatsApp({
        phone: adminAlertPhone,
        message: adminAlertWaText,
        imageUrl: (notifications?.whatsappAdminImageUrl as string) || undefined,
        metadata: { formName, leadId: newLeadId, recipient: 'admin' },
      }).catch((err) => {
        console.error('[formNotificationDispatcher] Admissions WhatsApp alert failed:', err)
      })
    }
  } catch (notifyErr) {
    console.error('[formNotificationDispatcher] Error:', notifyErr)
  }

  return { clientEmailDispatched }
}
