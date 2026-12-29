'use server'

import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { campusSettings, seoGlobalSettings, type PaymentGateway } from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { revalidatePath } from 'next/cache'
import { getAdminSession } from '@/lib/adminAuth'
import { S3Client, ListObjectsV2Command } from '@aws-sdk/client-s3'
import { generateUpiQrSvg } from '@/lib/utils/upiPayment'
import { isAllowedExternalUrl } from '@/lib/security/urlGuard'
import {
  fetchInternalCampusSettings,
  getInMemoryCampusSettings,
  redactCampusSettingsSecrets,
  setInMemoryCampusSettings,
  type CampusSettingsData,
} from '@/lib/settings/campusSettingsService'

export type { CampusSettingsData }

export async function getCampusSettingsAction(): Promise<CampusSettingsData> {
  const [settings, session] = await Promise.all([
    fetchInternalCampusSettings(),
    getAdminSession().catch(() => null),
  ])
  return session ? settings : redactCampusSettingsSecrets(settings)
}

export async function updateCampusSettingsAction(
  data: Partial<Omit<CampusSettingsData, 'id' | 'updatedAt'>> & { siteBaseUrl?: string }
): Promise<{ success: boolean; settings?: CampusSettingsData; error?: string }> {
  try {
    await ensureDatabaseSchema()


    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }
    if (data.instituteLegalName !== undefined && !data.instituteLegalName.trim()) {
      return { success: false, error: 'Institute Legal Name cannot be empty.' }
    }
    if (data.supportEmail !== undefined && !/^\S+@\S+\.\S+$/.test(data.supportEmail.trim())) {
      return { success: false, error: 'Please enter a valid support email address.' }
    }
    if (data.standardFee !== undefined && data.standardFee < 0) {
      return { success: false, error: 'Standard fee cannot be negative.' }
    }
    if (data.launchOfferFee !== undefined && data.launchOfferFee < 0) {
      return { success: false, error: 'Launch offer fee cannot be negative.' }
    }

    // Sanitize SMTP host (e.g. if user types 'smtp@gmail.com' instead of 'smtp.gmail.com')
    let sanitizedSmtpHost = data.smtpHost !== undefined ? data.smtpHost.trim() : undefined
    if (sanitizedSmtpHost) {
      sanitizedSmtpHost = sanitizedSmtpHost
        .replace(/^https?:\/\//i, '')
        .replace(/^smtp:\/\//i, '')
        .replace(/@/g, '.')
    }

    const payload = {
      ...(data.instituteLegalName !== undefined && { instituteLegalName: data.instituteLegalName.trim() }),
      ...(data.tagline !== undefined && { tagline: data.tagline.trim() }),
      ...(data.titleSeparator !== undefined && { titleSeparator: data.titleSeparator.trim() }),
      ...(data.siteLogo !== undefined && { siteLogo: data.siteLogo.trim() }),
      ...(data.faviconUrl !== undefined && { faviconUrl: data.faviconUrl.trim() }),
      ...(data.campusLocation !== undefined && { campusLocation: data.campusLocation.trim() }),
      ...(data.supportEmail !== undefined && { supportEmail: data.supportEmail.trim().toLowerCase() }),
      ...(data.deskPhone !== undefined && { deskPhone: data.deskPhone.trim() }),
      ...(data.whatsappPhone !== undefined && { whatsappPhone: data.whatsappPhone.trim() }),
      ...(data.googleMapsUrl !== undefined && { googleMapsUrl: data.googleMapsUrl.trim() }),
      ...(data.enquiriesHours !== undefined && { enquiriesHours: data.enquiriesHours.trim() }),
      ...(data.studioHours !== undefined && { studioHours: data.studioHours.trim() }),
      ...(data.landmarkNotice !== undefined && { landmarkNotice: data.landmarkNotice.trim() }),
      ...(data.privacyUrl !== undefined && { privacyUrl: data.privacyUrl.trim() }),
      ...(data.termsUrl !== undefined && { termsUrl: data.termsUrl.trim() }),
      ...(data.linkedinUrl !== undefined && { linkedinUrl: data.linkedinUrl.trim() }),
      ...(data.instagramUrl !== undefined && { instagramUrl: data.instagramUrl.trim() }),
      ...(data.facebookUrl !== undefined && { facebookUrl: data.facebookUrl.trim() }),
      ...(data.youtubeUrl !== undefined && { youtubeUrl: data.youtubeUrl.trim() }),
      ...(data.twitterUrl !== undefined && { twitterUrl: data.twitterUrl.trim() }),
      ...(data.storageDriver !== undefined && { storageDriver: data.storageDriver }),
      ...(data.storageBucket !== undefined && { storageBucket: data.storageBucket.trim() }),
      ...(data.r2AccountId !== undefined && { r2AccountId: data.r2AccountId.trim() }),
      ...(data.r2AccessKeyId !== undefined && { r2AccessKeyId: data.r2AccessKeyId.trim() }),
      ...(data.r2SecretAccessKey !== undefined && { r2SecretAccessKey: data.r2SecretAccessKey.trim() }),
      ...(data.r2CustomDomain !== undefined && { r2CustomDomain: data.r2CustomDomain.trim().replace(/\/$/, '') }),
      ...(data.publicEdgeUrl !== undefined && { publicEdgeUrl: data.publicEdgeUrl.trim().replace(/\/$/, '') }),
      ...(data.cfZoneId !== undefined && { cfZoneId: data.cfZoneId.trim() }),
      ...(data.cfApiToken !== undefined && { cfApiToken: data.cfApiToken.trim() }),
      ...(data.standardFee !== undefined && { standardFee: Number(data.standardFee) }),
      ...(data.launchOfferFee !== undefined && { launchOfferFee: Number(data.launchOfferFee) }),
      ...(data.depositAmount !== undefined && { depositAmount: Number(data.depositAmount) }),
      ...(data.uiuxAddonFee !== undefined && { uiuxAddonFee: Number(data.uiuxAddonFee) }),
      ...(data.maxMilestoneCredits !== undefined && { maxMilestoneCredits: Number(data.maxMilestoneCredits) }),
      ...(data.mandatoryVerification !== undefined && { mandatoryVerification: Boolean(data.mandatoryVerification) }),
      ...(data.bcryptHashingEnabled !== undefined && { bcryptHashingEnabled: Boolean(data.bcryptHashingEnabled) }),
      ...(data.jwtSessionsEnabled !== undefined && { jwtSessionsEnabled: Boolean(data.jwtSessionsEnabled) }),
      
      ...(data.webhookUrl !== undefined && { webhookUrl: data.webhookUrl.trim() }),
      ...(data.webhookSecret !== undefined && { webhookSecret: data.webhookSecret.trim() }),
      ...(data.webhookEvents !== undefined && { webhookEvents: data.webhookEvents }),
      ...(data.webhookEnabled !== undefined && { webhookEnabled: Boolean(data.webhookEnabled) }),

      ...(data.chatWebhookUrl !== undefined && { chatWebhookUrl: data.chatWebhookUrl.trim() }),
      ...(data.chatWebhookSecret !== undefined && { chatWebhookSecret: data.chatWebhookSecret.trim() }),
      ...(data.chatAssistantName !== undefined && { chatAssistantName: data.chatAssistantName.trim() }),
      ...(data.chatSubtitle !== undefined && { chatSubtitle: data.chatSubtitle.trim() }),
      ...(data.chatGreeting !== undefined && { chatGreeting: data.chatGreeting.trim() }),
      ...(data.chatQuickPills !== undefined && { chatQuickPills: data.chatQuickPills.trim() }),
      ...(data.chatPredictiveActions !== undefined && { chatPredictiveActions: data.chatPredictiveActions.trim() }),
      ...(data.chatEnabled !== undefined && { chatEnabled: Boolean(data.chatEnabled) }),

      ...(data.emailDriver !== undefined && { emailDriver: data.emailDriver }),
      ...(data.emailWebhookUrl !== undefined && { emailWebhookUrl: data.emailWebhookUrl.trim() }),
      ...(data.emailWebhookSecret !== undefined && { emailWebhookSecret: data.emailWebhookSecret.trim() }),
      ...(sanitizedSmtpHost !== undefined && { smtpHost: sanitizedSmtpHost }),
      ...(data.smtpPort !== undefined && { smtpPort: Number(data.smtpPort) || 587 }),
      ...(data.smtpUser !== undefined && { smtpUser: data.smtpUser.trim() }),
      ...(data.smtpPassword !== undefined && { smtpPassword: data.smtpPassword.trim() }),
      ...(data.smtpFromName !== undefined && { smtpFromName: data.smtpFromName.trim() }),
      ...(data.smtpFromEmail !== undefined && { smtpFromEmail: data.smtpFromEmail.trim().toLowerCase() }),
      ...(data.smtpSecure !== undefined && { smtpSecure: Boolean(data.smtpSecure) }),

      ...(data.whatsappWebhookUrl !== undefined && { whatsappWebhookUrl: data.whatsappWebhookUrl.trim() }),
      ...(data.whatsappAuthType !== undefined && { whatsappAuthType: data.whatsappAuthType.trim() }),
      ...(data.whatsappUsername !== undefined && { whatsappUsername: data.whatsappUsername.trim() }),
      ...(data.whatsappPassword !== undefined && { whatsappPassword: data.whatsappPassword.trim() }),
      ...(data.whatsappEnabled !== undefined && { whatsappEnabled: Boolean(data.whatsappEnabled) }),
      ...(data.whatsappAdminAlertsEnabled !== undefined && { whatsappAdminAlertsEnabled: Boolean(data.whatsappAdminAlertsEnabled) }),
      ...(data.whatsappAdminAlertPhone !== undefined && { whatsappAdminAlertPhone: data.whatsappAdminAlertPhone.trim() }),

      ...(data.journeyStepsConfig !== undefined && { journeyStepsConfig: data.journeyStepsConfig }),
      ...(data.assessmentVideoSessionLimitMinutes !== undefined && { assessmentVideoSessionLimitMinutes: Number(data.assessmentVideoSessionLimitMinutes) || 10 }),
      ...(data.assessmentVideoMinDurationSeconds !== undefined && { assessmentVideoMinDurationSeconds: Number(data.assessmentVideoMinDurationSeconds) || 120 }),
      ...(data.assessmentVideoMaxDurationSeconds !== undefined && { assessmentVideoMaxDurationSeconds: Number(data.assessmentVideoMaxDurationSeconds) || 150 }),

      ...(data.upiEnabled !== undefined && { upiEnabled: Boolean(data.upiEnabled) }),
      ...(data.upiId !== undefined && { upiId: data.upiId.trim() }),
      ...(data.upiPayeeName !== undefined && { upiPayeeName: data.upiPayeeName.trim() }),
      ...(data.upiMcc !== undefined && { upiMcc: data.upiMcc.trim() }),
      ...(data.bankTransferEnabled !== undefined && { bankTransferEnabled: Boolean(data.bankTransferEnabled) }),
      ...(data.bankAccountNumber !== undefined && { bankAccountNumber: data.bankAccountNumber.trim() }),
      ...(data.bankIfsc !== undefined && { bankIfsc: data.bankIfsc.trim().toUpperCase() }),
      ...(data.bankName !== undefined && { bankName: data.bankName.trim() }),
      ...(data.bankBranch !== undefined && { bankBranch: data.bankBranch.trim() }),
      ...(data.bankBeneficiaryName !== undefined && { bankBeneficiaryName: data.bankBeneficiaryName.trim() }),
      ...(data.paymentContactWhatsapp !== undefined && { paymentContactWhatsapp: data.paymentContactWhatsapp.trim() }),
      ...(data.paymentContactEmail !== undefined && { paymentContactEmail: data.paymentContactEmail.trim() }),

      updatedAt: new Date(),
    }

    // Process multiple payment gateways if provided
    if (data.paymentGateways !== undefined && Array.isArray(data.paymentGateways)) {
      const currentCache = getInMemoryCampusSettings()
      const deposit = data.depositAmount ?? currentCache.depositAmount ?? 10000
      const processedGateways = data.paymentGateways.map((gw) => {
        let svg = gw.upiQrSvg
        if ((!svg || data.depositAmount !== undefined) && gw.upiId) {
          try {
            svg = generateUpiQrSvg(
              {
                upiId: gw.upiId.trim(),
                payeeName: gw.upiPayeeName ? gw.upiPayeeName.trim() : 'Contagion',
                amount: deposit,
                note: 'Contagion Seat Deposit',
                mcc: gw.upiMcc ? gw.upiMcc.trim() : undefined,
              },
              240
            )
          } catch (e) {
            console.warn('Failed to generate QR for gateway:', gw.id, e)
          }
        }
        return {
          ...gw,
          id: gw.id || `gw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          label: gw.label ? gw.label.trim() : 'Payment Gateway',
          upiId: (gw.upiId || '').trim(),
          upiPayeeName: (gw.upiPayeeName || '').trim(),
          upiMcc: (gw.upiMcc || '').trim(),
          bankAccountNumber: (gw.bankAccountNumber || '').trim(),
          bankIfsc: (gw.bankIfsc || '').trim().toUpperCase(),
          bankName: (gw.bankName || '').trim(),
          bankBranch: (gw.bankBranch || '').trim(),
          bankBeneficiaryName: (gw.bankBeneficiaryName || '').trim(),
          paymentContactWhatsapp: (gw.paymentContactWhatsapp || '').trim(),
          paymentContactEmail: (gw.paymentContactEmail || '').trim(),
          upiQrSvg: svg,
        }
      })

      // Ensure at least one default
      const hasDefault = processedGateways.some((g) => g.isDefault)
      if (!hasDefault && processedGateways.length > 0) {
        processedGateways[0].isDefault = true
      }

      ;(payload as any).paymentGateways = processedGateways

      // Sync root columns to default gateway
      const defaultGw = processedGateways.find((g) => g.isDefault) || processedGateways[0]
      if (defaultGw) {
        ;(payload as any).upiEnabled = Boolean(defaultGw.upiEnabled)
        ;(payload as any).upiId = defaultGw.upiId
        ;(payload as any).upiPayeeName = defaultGw.upiPayeeName
        ;(payload as any).upiMcc = defaultGw.upiMcc
        ;(payload as any).bankTransferEnabled = Boolean(defaultGw.bankTransferEnabled)
        ;(payload as any).bankAccountNumber = defaultGw.bankAccountNumber
        ;(payload as any).bankIfsc = defaultGw.bankIfsc
        ;(payload as any).bankName = defaultGw.bankName
        ;(payload as any).bankBranch = defaultGw.bankBranch
        ;(payload as any).bankBeneficiaryName = defaultGw.bankBeneficiaryName
        if (defaultGw.paymentContactWhatsapp) {
          ;(payload as any).paymentContactWhatsapp = defaultGw.paymentContactWhatsapp
        }
        if (defaultGw.paymentContactEmail) {
          ;(payload as any).paymentContactEmail = defaultGw.paymentContactEmail
        }
        if (defaultGw.upiQrSvg) {
          ;(payload as any).upiQrSvg = defaultGw.upiQrSvg
        }
      }
    }

    // Auto-generate fresh UPI QR SVG if UPI details or deposit amount changed
    if (data.upiId !== undefined || data.upiPayeeName !== undefined || data.depositAmount !== undefined) {
      const currentCache = getInMemoryCampusSettings()
      const vpa = data.upiId ?? currentCache.upiId
      const name = data.upiPayeeName ?? currentCache.upiPayeeName
      const deposit = data.depositAmount ?? currentCache.depositAmount ?? 10000
      try {
        const svg = generateUpiQrSvg({
          upiId: vpa,
          payeeName: name,
          amount: deposit,
          note: 'Contagion Seat Deposit',
        }, 240)
        ;(payload as Record<string, unknown>).upiQrSvg = svg
      } catch (err) {
        console.warn('Failed to auto-generate UPI QR SVG:', err)
      }
    }

    try {
      const [updated] = await db
        .update(campusSettings)
        .set(payload)
        .where(eq(campusSettings.id, 1))
        .returning()

      if (updated) {
        const nextCache: CampusSettingsData = {
          ...getInMemoryCampusSettings(),
          ...payload,
          id: updated.id,
          updatedAt: updated.updatedAt ? new Date(updated.updatedAt).toISOString() : new Date().toISOString(),
        }
        setInMemoryCampusSettings(nextCache)

        if (
          data.instituteLegalName !== undefined ||
          data.tagline !== undefined ||
          data.titleSeparator !== undefined ||
          data.siteBaseUrl !== undefined
        ) {
          try {
            await db
              .update(seoGlobalSettings)
              .set({
                ...(data.instituteLegalName !== undefined && { siteName: data.instituteLegalName.trim() }),
                ...(data.tagline !== undefined && { tagline: data.tagline.trim() }),
                ...(data.titleSeparator !== undefined && { titleSeparator: data.titleSeparator.trim() }),
                ...(data.siteBaseUrl !== undefined && {
                  defaultCanonicalBase: data.siteBaseUrl.trim().replace(/\/+$/, ''),
                }),
              })
              .where(eq(seoGlobalSettings.id, 1))
          } catch (seoErr) {
            console.warn('[updateCampusSettingsAction] SEO sync warning:', seoErr)
          }
        }

        try {
          revalidatePath('/admin/settings')
          revalidatePath('/admin/seo/global')
          revalidatePath('/sitemap.xml')
          revalidatePath('/robots.txt')
          revalidatePath('/admin/media')
          revalidatePath('/', 'layout')
          revalidatePath('/admin', 'layout')
          revalidatePath('/book-a-session')
          revalidatePath('/start-a-project')
          revalidatePath('/fees')
        } catch (revErr) {
          console.warn('[updateCampusSettingsAction] revalidatePath warning:', revErr)
        }
        return { success: true, settings: nextCache }
      }
    } catch (dbErr) {
      console.warn('[updateCampusSettingsAction] DB update failed, saving to memory fallback:', dbErr)
    }

    // Memory fallback update
    const fallbackNext: CampusSettingsData = {
      ...getInMemoryCampusSettings(),
      ...payload,
      updatedAt: new Date().toISOString(),
    }
    setInMemoryCampusSettings(fallbackNext)

    try {
      revalidatePath('/admin/settings')
      revalidatePath('/admin/media')
      revalidatePath('/', 'layout')
      revalidatePath('/admin', 'layout')
      revalidatePath('/book-a-session')
      revalidatePath('/start-a-project')
      revalidatePath('/fees')
    } catch (revErr) {
      console.warn('[updateCampusSettingsAction] revalidatePath warning:', revErr)
    }
    return { success: true, settings: fallbackNext }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error updating campus settings'
    return { success: false, error: msg }
  }
}

/**
 * Test Cloudflare R2 Connection credentials
 */
export async function testR2ConnectionAction(creds: {
  accountId: string
  accessKeyId: string
  secretAccessKey: string
  bucket: string
}): Promise<{ success: boolean; message: string; objectCount?: number }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, message: 'Unauthorized: Admin authentication required.' }
    }
    if (!creds.accountId || !creds.accessKeyId || !creds.secretAccessKey || !creds.bucket) {
      return { success: false, message: 'Please fill in Account ID, Access Key ID, Secret Key, and Bucket name.' }
    }

    const testClient = new S3Client({
      region: 'auto',
      endpoint: `https://${creds.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: creds.accessKeyId,
        secretAccessKey: creds.secretAccessKey,
      },
      forcePathStyle: true,
    })

    const res = await testClient.send(new ListObjectsV2Command({ Bucket: creds.bucket, MaxKeys: 5 }))
    const count = res.KeyCount || (res.Contents ? res.Contents.length : 0)

    return {
      success: true,
      message: `Successfully connected to Cloudflare R2 bucket "${creds.bucket}"! (Verified ${count} object(s))`,
      objectCount: count,
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Connection failed'
    return { success: false, message: `Cloudflare R2 connection test failed: ${msg}` }
  }
}

export async function testCloudflarePurgeAction(creds: {
  zoneId: string
  apiToken: string
}): Promise<{ success: boolean; message: string; zoneName?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, message: 'Unauthorized: Admin authentication required.' }
    }
    const { testCloudflareZoneToken } = await import('@/lib/cloudflareCache')
    return await testCloudflareZoneToken({
      zoneId: creds.zoneId,
      apiToken: creds.apiToken,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Verification failed'
    return { success: false, message: `Cloudflare verification failed: ${msg}` }
  }
}

/**
 * Test Webhook endpoint (sends a test ping JSON payload)
 */
export async function testWebhookAction(input: {
  webhookUrl: string
  webhookSecret?: string
}): Promise<{ success: boolean; message: string; statusCode?: number }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, message: 'Unauthorized: Admin authentication required.' }
    }
    if (!input.webhookUrl || !isAllowedExternalUrl(input.webhookUrl)) {
      return { success: false, message: 'Please provide a valid public HTTP/HTTPS webhook URL.' }
    }

    const testPayload = {
      event: 'system.ping',
      timestamp: new Date().toISOString(),
      source: 'Contagion Admin Console',
      message: 'Test ping from Contagion webhook configuration',
    }

    const res = await fetch(input.webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(input.webhookSecret ? { 'X-Webhook-Secret': input.webhookSecret } : {}),
      },
      body: JSON.stringify(testPayload),
      signal: AbortSignal.timeout(8000),
    })

    if (res.ok) {
      return {
        success: true,
        message: `Webhook ping acknowledged successfully! (HTTP ${res.status})`,
        statusCode: res.status,
      }
    } else {
      return {
        success: false,
        message: `Webhook endpoint returned HTTP ${res.status} ${res.statusText}`,
        statusCode: res.status,
      }
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Connection failed'
    return { success: false, message: `Webhook delivery error: ${msg}` }
  }
}

/**
 * Resolves SMTP host using IPv4 and falls back to public DNS resolvers (8.8.8.8 / 1.1.1.1)
 * if local Windows system DNS resolver fails with ENOTFOUND.
 */
async function resolveSmtpHost(rawHost: string): Promise<{ resolvedHost: string; isIp: boolean }> {
  const clean = rawHost.replace(/^https?:\/\//i, '').replace(/^smtp:\/\//i, '').replace(/@/g, '.').trim()
  if (!clean) return { resolvedHost: clean, isIp: false }
  if (/^\d+\.\d+\.\d+\.\d+$/.test(clean)) return { resolvedHost: clean, isIp: true }

  try {
    const dns = await import('dns')
    if (typeof dns.setDefaultResultOrder === 'function') {
      dns.setDefaultResultOrder('ipv4first')
    }
    const [ip] = await dns.promises.resolve4(clean)
    if (ip) return { resolvedHost: clean, isIp: false }
  } catch {
    // If standard system DNS lookup fails with ENOTFOUND on Windows, try Google/Cloudflare public DNS
    try {
      const dns = await import('dns')
      const resolver = new dns.promises.Resolver()
      resolver.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4'])
      const [resolvedIp] = await resolver.resolve4(clean)
      if (resolvedIp) {
        return { resolvedHost: resolvedIp, isIp: true }
      }
    } catch {
      // Fallback
    }
  }
  return { resolvedHost: clean, isIp: false }
}

/**
 * Test SMTP Server connectivity (Socket probe)
 */
export async function testSmtpConnectionAction(input: {
  host: string
  port: number
  secure?: boolean
}): Promise<{ success: boolean; message: string; sanitizedHost?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, message: 'Unauthorized: Admin authentication required.' }
    }
    const raw = (input.host || '').trim()
    if (!raw) {
      return { success: false, message: 'Please provide an SMTP host (e.g. smtp.gmail.com or smtp.resend.com).' }
    }

    // Auto-clean host if user typed smtp@gmail.com
    const cleanHost = raw.replace(/^https?:\/\//i, '').replace(/^smtp:\/\//i, '').replace(/@/g, '.')

    const net = await import('net')
    const tls = await import('tls')
    const dns = await import('dns')

    if (typeof dns.setDefaultResultOrder === 'function') {
      dns.setDefaultResultOrder('ipv4first')
    }

    const { resolvedHost, isIp } = await resolveSmtpHost(cleanHost)

    const port = Number(input.port) || 587
    const isTls = Boolean(input.secure) || port === 465

    return new Promise((resolve) => {
      let settled = false

      const socket = isTls
        ? tls.connect(
            port,
            resolvedHost,
            {
              servername: isIp ? cleanHost : undefined,
              rejectUnauthorized: false,
              timeout: 8000,
            },
            onConnect
          )
        : net.connect(
            {
              host: resolvedHost,
              port,
              family: 4,
              timeout: 8000,
            },
            onConnect
          )

      function onConnect() {
        if (settled) return
        settled = true
        socket.destroy()
        resolve({
          success: true,
          message: `Successfully reached SMTP server ${cleanHost}:${port}! Port is open and responsive.`,
          sanitizedHost: cleanHost !== raw ? cleanHost : undefined,
        })
      }

      socket.on('error', (err) => {
        if (settled) return
        settled = true
        socket.destroy()
        resolve({
          success: false,
          message: `Failed to connect to ${cleanHost}:${port} - ${err.message}`,
          sanitizedHost: cleanHost !== raw ? cleanHost : undefined,
        })
      })

      socket.on('timeout', () => {
        if (settled) return
        settled = true
        socket.destroy()
        resolve({
          success: false,
          message: `Connection timed out connecting to ${cleanHost}:${port}`,
          sanitizedHost: cleanHost !== raw ? cleanHost : undefined,
        })
      })
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'SMTP check failed'
    return { success: false, message: msg }
  }
}

/**
 * Test n8n Chat AI Webhook endpoint
 */
export async function testChatWebhookAction(input: {
  webhookUrl: string
  webhookSecret?: string
}): Promise<{ success: boolean; message: string; sampleReply?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, message: 'Unauthorized: Admin authentication required.' }
    }
    if (!input.webhookUrl || !isAllowedExternalUrl(input.webhookUrl)) {
      return { success: false, message: 'Please provide a valid public HTTP/HTTPS webhook URL.' }
    }

    const payload = {
      chatInput: 'Hello, this is a test probe from Contagion Settings.',
      message: 'Hello, this is a test probe from Contagion Settings.',
      sessionId: 'settings-test-probe',
      source: 'studio-incubator-admin',
      timestamp: new Date().toISOString(),
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    if (input.webhookSecret?.trim()) {
      headers['Authorization'] = `Bearer ${input.webhookSecret.trim()}`
      headers['X-Webhook-Secret'] = input.webhookSecret.trim()
    }

    const res = await fetch(input.webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    })

    if (res.ok) {
      const data = await res.json().catch(() => null)
      const reply =
        data?.output ||
        data?.response ||
        data?.message ||
        data?.text ||
        (typeof data === 'string' ? data : null)

      return {
        success: true,
        message: reply
          ? `Connected successfully! Agent response: "${reply.slice(0, 120)}${reply.length > 120 ? '...' : ''}"`
          : `Connected successfully! (HTTP ${res.status})`,
        sampleReply: reply || undefined,
      }
    } else {
      return {
        success: false,
        message: `n8n webhook returned HTTP ${res.status} ${res.statusText}`,
      }
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Connection failed'
    return { success: false, message: `Webhook connection test failed: ${msg}` }
  }
}

/**
 * Send a Test Message / Email (supports either Direct SMTP or n8n Webhook Mailer)
 */
export async function sendTestEmailAction(input: {
  recipient: string
  driver: 'smtp' | 'webhook'
  // SMTP options
  host?: string
  port?: number
  user?: string
  password?: string
  secure?: boolean
  fromName?: string
  fromEmail?: string
  // Webhook options
  webhookUrl?: string
  webhookSecret?: string
}): Promise<{ success: boolean; message: string; details?: Record<string, unknown> }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, message: 'Unauthorized: Admin authentication required.' }
    }
    const targetRecipient = input.recipient.trim()
    if (!targetRecipient || !/^\S+@\S+\.\S+$/.test(targetRecipient)) {
      return { success: false, message: 'Please enter a valid recipient email address.' }
    }

    const fromName = input.fromName?.trim() || 'Contagion Admissions'
    const fromEmail = input.fromEmail?.trim() || 'hello@contagion.co.in'
    const subject = 'Test Email from Contagion Console'

    // Mode A: n8n / HTTP Webhook Mailer
    if (input.driver === 'webhook') {
      const url = (input.webhookUrl || '').trim()
      if (!url || !url.startsWith('http')) {
        return { success: false, message: 'Please enter a valid n8n Email Webhook URL.' }
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      }
      if (input.webhookSecret?.trim()) {
        headers['Authorization'] = `Bearer ${input.webhookSecret.trim()}`
        headers['X-Webhook-Secret'] = input.webhookSecret.trim()
      }

      const payload = {
        event: 'email.send',
        to: targetRecipient,
        fromName,
        fromEmail,
        subject,
        message: `Hello!\n\nThis is a verified test email dispatched from Contagion Console via n8n webhook.\n\nTimestamp: ${new Date().toISOString()}`,
        text: `Hello!\n\nThis is a verified test email dispatched from Contagion Console to confirm your n8n mailer webhook is working.\n\nRecipient: ${targetRecipient}\nTimestamp: ${new Date().toISOString()}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e4ea; border-radius: 12px; background: #ffffff;">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px;">
              <span style="display: inline-block; width: 12px; height: 12px; border-radius: 50%; background: #fffc6a; border: 2px solid #132855;"></span>
              <h2 style="margin: 0; color: #132855; font-size: 18px;">Contagion</h2>
            </div>
            <p style="color: #4d5670; font-size: 14px; line-height: 1.6;">Hello,</p>
            <p style="color: #132855; font-size: 15px; font-weight: bold;">Your n8n email webhook dispatcher is connected!</p>
            <p style="color: #4d5670; font-size: 14px; line-height: 1.6;">
              This test message confirms that your Contagion console can successfully dispatch outbound notifications, candidate invitations, and admissions receipts via your n8n workflow.
            </p>
            <div style="margin: 20px 0; padding: 12px 16px; background: #f5f5f1; border-radius: 8px; font-family: monospace; font-size: 12px; color: #132855;">
              <div><strong>Webhook URL:</strong> ${url}</div>
              <div><strong>Recipient:</strong> ${targetRecipient}</div>
              <div><strong>Time:</strong> ${new Date().toISOString()}</div>
            </div>
            <p style="color: #7f8699; font-size: 12px; margin-top: 24px; border-top: 1px solid #e2e4ea; padding-top: 12px;">
              Contagion · 101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005
            </p>
          </div>
        `,
        timestamp: new Date().toISOString(),
      }

      const res = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000),
      })

      if (res.ok) {
        return {
          success: true,
          message: `Successfully dispatched test message to n8n webhook! (HTTP ${res.status})`,
        }
      } else {
        return {
          success: false,
          message: `n8n webhook returned HTTP ${res.status} ${res.statusText}`,
        }
      }
    }

    // Mode B: Direct SMTP Transport
    const rawHost = (input.host || '').trim()
    if (!rawHost) {
      return { success: false, message: 'Please provide an SMTP host server (e.g. smtp.gmail.com).' }
    }
    const cleanHost = rawHost.replace(/^https?:\/\//i, '').replace(/^smtp:\/\//i, '').replace(/@/g, '.')
    const port = Number(input.port) || 587
    const isSecure = Boolean(input.secure) || port === 465

    const dns = await import('dns')
    if (typeof dns.setDefaultResultOrder === 'function') {
      dns.setDefaultResultOrder('ipv4first')
    }

    const nodemailer = await import('nodemailer')
    const isGmail = cleanHost.toLowerCase().includes('gmail') || cleanHost.toLowerCase().includes('googlemail')

    const cleanPassword = input.password ? input.password.replace(/\s+/g, '') : ''

    let transportConfig: Record<string, unknown>

    if (isGmail) {
      // Use nodemailer's official Gmail service preset which resolves and connects to Google's SMTP servers cleanly
      transportConfig = {
        service: 'gmail',
        auth: input.user
          ? {
              user: input.user.trim(),
              pass: cleanPassword,
            }
          : undefined,
        tls: {
          rejectUnauthorized: false,
        },
      }
    } else {
      const { resolvedHost, isIp } = await resolveSmtpHost(cleanHost)
      transportConfig = {
        host: resolvedHost,
        port,
        secure: isSecure,
        family: 4,
        auth: input.user
          ? {
              user: input.user.trim(),
              pass: cleanPassword,
            }
          : undefined,
        tls: {
          servername: isIp ? cleanHost : undefined,
          rejectUnauthorized: false,
        },
      }
    }

    const transporter = nodemailer.createTransport(transportConfig as any)

    const info = await transporter.sendMail({
      from: `"${fromName}" <${fromEmail || input.user || 'hello@contagion.co.in'}>`,
      to: targetRecipient,
      subject,
      text: `Hello!\n\nThis is a verified test email sent from the Contagion Console to confirm your email delivery configuration is working.\n\nTimestamp: ${new Date().toLocaleString('en-IN')}\nHost: ${cleanHost}:${port}\nContagion Pune`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e4ea; border-radius: 12px; background: #ffffff;">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px;">
            <span style="display: inline-block; width: 12px; height: 12px; border-radius: 50%; background: #fffc6a; border: 2px solid #132855;"></span>
            <h2 style="margin: 0; color: #132855; font-size: 18px;">Contagion</h2>
          </div>
          <p style="color: #4d5670; font-size: 14px; line-height: 1.6;">Hello,</p>
          <p style="color: #132855; font-size: 15px; font-weight: bold;">Your email delivery service is configured and connected!</p>
          <p style="color: #4d5670; font-size: 14px; line-height: 1.6;">
            This test message confirms that your Contagion console can successfully dispatch outbound notifications, candidate invitations, and admissions receipts.
          </p>
          <div style="margin: 20px 0; padding: 12px 16px; background: #f5f5f1; border-radius: 8px; font-family: monospace; font-size: 12px; color: #132855;">
            <div><strong>Host:</strong> ${cleanHost}:${port}</div>
            <div><strong>Sender:</strong> ${fromEmail || input.user}</div>
            <div><strong>Recipient:</strong> ${targetRecipient}</div>
            <div><strong>Time:</strong> ${new Date().toISOString()}</div>
          </div>
          <p style="color: #7f8699; font-size: 12px; margin-top: 24px; border-top: 1px solid #e2e4ea; padding-top: 12px;">
            Contagion · 101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005
          </p>
        </div>
      `,
    })

    return {
      success: true,
      message: `Test email sent successfully to ${targetRecipient}! (Message ID: ${info.messageId})`,
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to send test email'
    if (
      msg.includes('535') ||
      msg.includes('BadCredentials') ||
      msg.includes('Username and Password not accepted')
    ) {
      return {
        success: false,
        message:
          'Google rejected your SMTP login (535 Bad Credentials). When using Gmail, ensure 2-Step Verification is turned ON and use a 16-character Google App Password (generated at myaccount.google.com/apppasswords), not your personal account password.',
      }
    }
    return { success: false, message: `Email delivery failed: ${msg}` }
  }
}

