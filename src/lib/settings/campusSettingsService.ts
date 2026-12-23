import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { campusSettings, type PaymentGateway } from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'

export interface CampusSettingsData {
  id: number
  instituteLegalName: string
  tagline: string
  titleSeparator: string
  siteLogo: string
  faviconUrl: string
  campusLocation: string
  supportEmail: string
  deskPhone: string
  whatsappPhone: string
  googleMapsUrl: string
  enquiriesHours: string
  studioHours: string
  landmarkNotice: string
  privacyUrl: string
  termsUrl: string
  linkedinUrl: string
  instagramUrl: string
  facebookUrl: string
  youtubeUrl: string
  twitterUrl: string
  storageDriver: 'r2' | 'local'
  storageBucket: string
  r2AccountId: string
  r2AccessKeyId: string
  r2SecretAccessKey: string
  r2CustomDomain: string
  publicEdgeUrl: string
  cfZoneId: string
  cfApiToken: string
  standardFee: number
  launchOfferFee: number
  depositAmount: number
  uiuxAddonFee: number
  maxMilestoneCredits: number
  mandatoryVerification: boolean
  bcryptHashingEnabled: boolean
  jwtSessionsEnabled: boolean

  // Webhooks
  webhookUrl: string
  webhookSecret: string
  webhookEvents: string
  webhookEnabled: boolean

  // SIA AI Chat
  chatWebhookUrl: string
  chatWebhookSecret: string
  chatAssistantName: string
  chatSubtitle: string
  chatGreeting: string
  chatQuickPills: string
  chatPredictiveActions: string
  chatEnabled: boolean

  // Outbound Email Gateway (SMTP or n8n Webhook)
  emailDriver: 'smtp' | 'webhook'
  emailWebhookUrl: string
  emailWebhookSecret: string
  smtpHost: string
  smtpPort: number
  smtpUser: string
  smtpPassword: string
  smtpFromName: string
  smtpFromEmail: string
  smtpSecure: boolean

  // WhatsApp Outbound Gateway (GoWA / wa.qquench.com)
  whatsappWebhookUrl?: string
  whatsappAuthType?: string
  whatsappUsername?: string
  whatsappPassword?: string
  whatsappEnabled?: boolean
  whatsappAdminAlertsEnabled?: boolean
  whatsappAdminAlertPhone?: string

  assessmentVideoSessionLimitMinutes?: number
  assessmentVideoMinDurationSeconds?: number
  assessmentVideoMaxDurationSeconds?: number

  // Payment & Banking Controls
  upiEnabled: boolean
  upiId: string
  upiPayeeName: string
  upiMcc: string
  bankTransferEnabled: boolean
  bankAccountNumber: string
  bankIfsc: string
  bankName: string
  bankBranch: string
  bankBeneficiaryName: string
  paymentContactWhatsapp: string
  paymentContactEmail: string
  upiQrSvg?: string | null
  paymentGateways?: PaymentGateway[]

  journeyStepsConfig?: Record<string, {
    greeting?: string
    subtitle?: string
    description?: string
    ctaText?: string
    ctaHref?: string
  }>

  updatedAt: string
}

export const DEFAULT_CAMPUS_SETTINGS: CampusSettingsData = {
  id: 1,
  instituteLegalName: 'Contagion',
  tagline: 'Brand, Digital & AI-Native Creative Consultancy',
  titleSeparator: '|',
  siteLogo: '/Contagion Logo White.svg',
  faviconUrl: '/favicon.ico',
  campusLocation: '',
  supportEmail: 'hello@contagion.com',
  deskPhone: '',
  whatsappPhone: '',
  googleMapsUrl: '',
  enquiriesHours: 'Monday to Friday, 9:00 am to 6:00 pm',
  studioHours: 'Monday to Friday, 9:00 am to 6:00 pm',
  landmarkNotice: '',
  privacyUrl: '/privacy',
  termsUrl: '/terms',
  linkedinUrl: '',
  instagramUrl: '',
  facebookUrl: '',
  youtubeUrl: '',
  twitterUrl: '',
  storageDriver: 'local',
  storageBucket: process.env.R2_BUCKET || 'contagion-media',
  r2AccountId: process.env.R2_ACCOUNT_ID || '',
  r2AccessKeyId: process.env.R2_ACCESS_KEY_ID || '',
  r2SecretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
  r2CustomDomain: process.env.R2_CUSTOM_DOMAIN || '',
  publicEdgeUrl: process.env.R2_PUBLIC_URL || '',
  cfZoneId: process.env.CLOUDFLARE_ZONE_ID || '',
  cfApiToken: process.env.CLOUDFLARE_API_TOKEN || '',
  standardFee: 0,
  launchOfferFee: 0,
  depositAmount: 0,
  uiuxAddonFee: 0,
  maxMilestoneCredits: 0,
  mandatoryVerification: true,
  bcryptHashingEnabled: true,
  jwtSessionsEnabled: true,

  webhookUrl: '',
  webhookSecret: '',
  webhookEvents: '["submission.created"]',
  webhookEnabled: false,

  chatWebhookUrl: '',
  chatWebhookSecret: '',
  chatAssistantName: 'Contagion AI',
  chatSubtitle: 'Brand & AI-Native Assistant',
  chatGreeting:
    "Hi! Ask us anything about Contagion's brand strategy, identity, packaging, digital experiences, or AI-native capabilities — or how to start a project.",
  chatQuickPills: 'What we do,AI-Native capabilities,Industries,Start a project',
  chatPredictiveActions:
    'What services do you offer?,Tell me about AI-Native work,Which industries do you work with?,How do we start a project?',
  chatEnabled: false,

  emailDriver: 'smtp',
  emailWebhookUrl: '',
  emailWebhookSecret: '',
  smtpHost: '',
  smtpPort: 587,
  smtpUser: '',
  smtpPassword: '',
  smtpFromName: 'Studio Incubator',
  smtpFromEmail: 'hello@studioincubator.com',
  smtpSecure: false,

  whatsappWebhookUrl: 'https://wa.qquench.com/send/message',
  whatsappAuthType: 'basic',
  whatsappUsername: 'qquench',
  whatsappPassword: '',
  whatsappEnabled: true,
  whatsappAdminAlertsEnabled: true,
  whatsappAdminAlertPhone: '+91 70305 08822',

  assessmentVideoSessionLimitMinutes: 10,
  assessmentVideoMinDurationSeconds: 120,
  assessmentVideoMaxDurationSeconds: 150,

  upiEnabled: true,
  upiId: 'studioincubator@icici',
  upiPayeeName: 'Studio Incubator',
  upiMcc: '',
  bankTransferEnabled: true,
  bankAccountNumber: '001234567890',
  bankIfsc: 'ICIC0000012',
  bankName: 'ICICI Bank',
  bankBranch: 'Shivajinagar, Pune',
  bankBeneficiaryName: 'Studio Incubator Pvt Ltd',
  paymentContactWhatsapp: '+91 70305 08822',
  paymentContactEmail: 'hello@studioincubator.com',
  upiQrSvg: null,
  paymentGateways: [
    {
      id: 'gateway_default',
      label: 'Primary ICICI Current Account',
      isDefault: true,
      upiEnabled: true,
      upiId: 'studioincubator@icici',
      upiPayeeName: 'Studio Incubator',
      upiMcc: '',
      bankTransferEnabled: true,
      bankAccountNumber: '001234567890',
      bankIfsc: 'ICIC0000012',
      bankName: 'ICICI Bank',
      bankBranch: 'Shivajinagar, Pune',
      bankBeneficiaryName: 'Studio Incubator Pvt Ltd',
      paymentContactWhatsapp: '+91 70305 08822',
      paymentContactEmail: 'hello@studioincubator.com',
      upiQrSvg: null,
    },
  ],

  updatedAt: new Date().toISOString(),
}

let inMemorySettings: CampusSettingsData = { ...DEFAULT_CAMPUS_SETTINGS }

export function getInMemoryCampusSettings(): CampusSettingsData {
  return inMemorySettings
}

export function setInMemoryCampusSettings(next: CampusSettingsData): void {
  inMemorySettings = next
}

/**
 * Strips sensitive integration credentials for unauthenticated/public callers.
 */
export function redactCampusSettingsSecrets(
  settings: CampusSettingsData
): CampusSettingsData {
  return {
    ...settings,
    r2AccessKeyId: '',
    r2SecretAccessKey: '',
    cfApiToken: '',
    webhookSecret: '',
    chatWebhookSecret: '',
    emailWebhookSecret: '',
    smtpUser: '',
    smtpPassword: '',
    whatsappUsername: '',
    whatsappPassword: '',
  }
}

/**
 * Internal server-only settings fetch (includes credentials for SMTP/R2/WhatsApp dispatchers).
 * Never expose this directly as a 'use server' action.
 */
export async function fetchInternalCampusSettings(): Promise<CampusSettingsData> {
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    return inMemorySettings
  }

  try {
    await ensureDatabaseSchema()

    const rows = await db
      .select()
      .from(campusSettings)
      .where(eq(campusSettings.id, 1))
      .limit(1)

    if (rows.length > 0 && rows[0]) {
      const row = rows[0]
      inMemorySettings = {
        id: row.id,
        instituteLegalName: row.instituteLegalName,
        tagline: row.tagline || DEFAULT_CAMPUS_SETTINGS.tagline,
        titleSeparator: row.titleSeparator || DEFAULT_CAMPUS_SETTINGS.titleSeparator,
        siteLogo: row.siteLogo || DEFAULT_CAMPUS_SETTINGS.siteLogo,
        faviconUrl: row.faviconUrl || DEFAULT_CAMPUS_SETTINGS.faviconUrl,
        campusLocation: row.campusLocation,
        supportEmail: row.supportEmail,
        deskPhone: row.deskPhone,
        whatsappPhone: row.whatsappPhone || DEFAULT_CAMPUS_SETTINGS.whatsappPhone,
        googleMapsUrl: row.googleMapsUrl || DEFAULT_CAMPUS_SETTINGS.googleMapsUrl,
        enquiriesHours: row.enquiriesHours || DEFAULT_CAMPUS_SETTINGS.enquiriesHours,
        studioHours: row.studioHours || DEFAULT_CAMPUS_SETTINGS.studioHours,
        landmarkNotice: row.landmarkNotice || DEFAULT_CAMPUS_SETTINGS.landmarkNotice,
        privacyUrl: ((row as Record<string, unknown>).privacyUrl as string) || DEFAULT_CAMPUS_SETTINGS.privacyUrl,
        termsUrl: ((row as Record<string, unknown>).termsUrl as string) || DEFAULT_CAMPUS_SETTINGS.termsUrl,
        linkedinUrl: ((row as Record<string, unknown>).linkedinUrl as string) || DEFAULT_CAMPUS_SETTINGS.linkedinUrl,
        instagramUrl: ((row as Record<string, unknown>).instagramUrl as string) || DEFAULT_CAMPUS_SETTINGS.instagramUrl,
        facebookUrl: ((row as Record<string, unknown>).facebookUrl as string) || DEFAULT_CAMPUS_SETTINGS.facebookUrl,
        youtubeUrl: ((row as Record<string, unknown>).youtubeUrl as string) || DEFAULT_CAMPUS_SETTINGS.youtubeUrl,
        twitterUrl: ((row as Record<string, unknown>).twitterUrl as string) || DEFAULT_CAMPUS_SETTINGS.twitterUrl,
        storageDriver: (row.storageDriver as 'r2' | 'local') || 'r2',
        storageBucket: row.storageBucket || DEFAULT_CAMPUS_SETTINGS.storageBucket,
        r2AccountId: row.r2AccountId || DEFAULT_CAMPUS_SETTINGS.r2AccountId,
        r2AccessKeyId: row.r2AccessKeyId || DEFAULT_CAMPUS_SETTINGS.r2AccessKeyId,
        r2SecretAccessKey: row.r2SecretAccessKey || DEFAULT_CAMPUS_SETTINGS.r2SecretAccessKey,
        r2CustomDomain: row.r2CustomDomain || '',
        publicEdgeUrl: row.publicEdgeUrl || DEFAULT_CAMPUS_SETTINGS.publicEdgeUrl,
        cfZoneId: row.cfZoneId || DEFAULT_CAMPUS_SETTINGS.cfZoneId,
        cfApiToken: row.cfApiToken || DEFAULT_CAMPUS_SETTINGS.cfApiToken,
        standardFee: row.standardFee,
        launchOfferFee: row.launchOfferFee,
        depositAmount: row.depositAmount,
        uiuxAddonFee: row.uiuxAddonFee ?? DEFAULT_CAMPUS_SETTINGS.uiuxAddonFee,
        maxMilestoneCredits: row.maxMilestoneCredits,
        mandatoryVerification: row.mandatoryVerification,
        bcryptHashingEnabled: row.bcryptHashingEnabled,
        jwtSessionsEnabled: row.jwtSessionsEnabled,

        webhookUrl: row.webhookUrl || '',
        webhookSecret: row.webhookSecret || '',
        webhookEvents: row.webhookEvents || DEFAULT_CAMPUS_SETTINGS.webhookEvents,
        webhookEnabled: row.webhookEnabled ?? false,

        chatWebhookUrl: row.chatWebhookUrl || '',
        chatWebhookSecret: row.chatWebhookSecret || '',
        chatAssistantName: row.chatAssistantName || 'SIA',
        chatSubtitle: row.chatSubtitle || DEFAULT_CAMPUS_SETTINGS.chatSubtitle,
        chatGreeting: row.chatGreeting || DEFAULT_CAMPUS_SETTINGS.chatGreeting,
        chatQuickPills: row.chatQuickPills || DEFAULT_CAMPUS_SETTINGS.chatQuickPills,
        chatPredictiveActions:
          ((row as Record<string, unknown>).chatPredictiveActions as string) ||
          DEFAULT_CAMPUS_SETTINGS.chatPredictiveActions,
        chatEnabled: row.chatEnabled ?? true,

        emailDriver: (row.emailDriver as 'smtp' | 'webhook') || 'smtp',
        emailWebhookUrl: row.emailWebhookUrl || '',
        emailWebhookSecret: row.emailWebhookSecret || '',
        smtpHost: row.smtpHost || '',
        smtpPort: row.smtpPort ?? 587,
        smtpUser: row.smtpUser || '',
        smtpPassword: row.smtpPassword || '',
        smtpFromName: row.smtpFromName || DEFAULT_CAMPUS_SETTINGS.smtpFromName,
        smtpFromEmail: row.smtpFromEmail || DEFAULT_CAMPUS_SETTINGS.smtpFromEmail,
        smtpSecure: row.smtpSecure ?? false,

        whatsappWebhookUrl: (row as any).whatsappWebhookUrl || DEFAULT_CAMPUS_SETTINGS.whatsappWebhookUrl,
        whatsappAuthType: (row as any).whatsappAuthType || DEFAULT_CAMPUS_SETTINGS.whatsappAuthType,
        whatsappUsername: (row as any).whatsappUsername || DEFAULT_CAMPUS_SETTINGS.whatsappUsername,
        whatsappPassword: (row as any).whatsappPassword || '',
        whatsappEnabled: (row as any).whatsappEnabled ?? DEFAULT_CAMPUS_SETTINGS.whatsappEnabled,
        whatsappAdminAlertsEnabled:
          (row as any).whatsappAdminAlertsEnabled ?? DEFAULT_CAMPUS_SETTINGS.whatsappAdminAlertsEnabled,
        whatsappAdminAlertPhone:
          (row as any).whatsappAdminAlertPhone || DEFAULT_CAMPUS_SETTINGS.whatsappAdminAlertPhone,

        journeyStepsConfig:
          ((row as Record<string, unknown>).journeyStepsConfig as CampusSettingsData['journeyStepsConfig']) ||
          undefined,
        assessmentVideoSessionLimitMinutes:
          (row as any).assessmentVideoSessionLimitMinutes ?? 10,
        assessmentVideoMinDurationSeconds:
          (row as any).assessmentVideoMinDurationSeconds ?? 120,
        assessmentVideoMaxDurationSeconds:
          (row as any).assessmentVideoMaxDurationSeconds ?? 150,

        upiEnabled: (row as any).upiEnabled ?? DEFAULT_CAMPUS_SETTINGS.upiEnabled,
        upiId: (row as any).upiId || DEFAULT_CAMPUS_SETTINGS.upiId,
        upiPayeeName: (row as any).upiPayeeName || DEFAULT_CAMPUS_SETTINGS.upiPayeeName,
        upiMcc: (row as any).upiMcc || DEFAULT_CAMPUS_SETTINGS.upiMcc,
        bankTransferEnabled:
          (row as any).bankTransferEnabled ?? DEFAULT_CAMPUS_SETTINGS.bankTransferEnabled,
        bankAccountNumber:
          (row as any).bankAccountNumber || DEFAULT_CAMPUS_SETTINGS.bankAccountNumber,
        bankIfsc: (row as any).bankIfsc || DEFAULT_CAMPUS_SETTINGS.bankIfsc,
        bankName: (row as any).bankName || DEFAULT_CAMPUS_SETTINGS.bankName,
        bankBranch: (row as any).bankBranch || DEFAULT_CAMPUS_SETTINGS.bankBranch,
        bankBeneficiaryName:
          (row as any).bankBeneficiaryName || DEFAULT_CAMPUS_SETTINGS.bankBeneficiaryName,
        paymentContactWhatsapp:
          (row as any).paymentContactWhatsapp || DEFAULT_CAMPUS_SETTINGS.paymentContactWhatsapp,
        paymentContactEmail:
          (row as any).paymentContactEmail || DEFAULT_CAMPUS_SETTINGS.paymentContactEmail,
        upiQrSvg: (row as any).upiQrSvg || null,

        paymentGateways:
          Array.isArray((row as any).paymentGateways) && (row as any).paymentGateways.length > 0
            ? ((row as any).paymentGateways as PaymentGateway[])
            : [
                {
                  id: 'gateway_default',
                  label: 'Primary Account',
                  isDefault: true,
                  upiEnabled: (row as any).upiEnabled ?? DEFAULT_CAMPUS_SETTINGS.upiEnabled,
                  upiId: (row as any).upiId || DEFAULT_CAMPUS_SETTINGS.upiId,
                  upiPayeeName:
                    (row as any).upiPayeeName || DEFAULT_CAMPUS_SETTINGS.upiPayeeName,
                  upiMcc: (row as any).upiMcc || '',
                  bankTransferEnabled:
                    (row as any).bankTransferEnabled ?? DEFAULT_CAMPUS_SETTINGS.bankTransferEnabled,
                  bankAccountNumber:
                    (row as any).bankAccountNumber || DEFAULT_CAMPUS_SETTINGS.bankAccountNumber,
                  bankIfsc: (row as any).bankIfsc || DEFAULT_CAMPUS_SETTINGS.bankIfsc,
                  bankName: (row as any).bankName || DEFAULT_CAMPUS_SETTINGS.bankName,
                  bankBranch: (row as any).bankBranch || DEFAULT_CAMPUS_SETTINGS.bankBranch,
                  bankBeneficiaryName:
                    (row as any).bankBeneficiaryName || DEFAULT_CAMPUS_SETTINGS.bankBeneficiaryName,
                  paymentContactWhatsapp:
                    (row as any).paymentContactWhatsapp ||
                    DEFAULT_CAMPUS_SETTINGS.paymentContactWhatsapp,
                  paymentContactEmail:
                    (row as any).paymentContactEmail || DEFAULT_CAMPUS_SETTINGS.paymentContactEmail,
                  upiQrSvg: (row as any).upiQrSvg || null,
                },
              ],

        updatedAt: row.updatedAt
          ? new Date(row.updatedAt).toISOString()
          : new Date().toISOString(),
      }
      return inMemorySettings
    }

    const [inserted] = await db
      .insert(campusSettings)
      .values({
        id: 1,
        instituteLegalName: DEFAULT_CAMPUS_SETTINGS.instituteLegalName,
        tagline: DEFAULT_CAMPUS_SETTINGS.tagline,
        titleSeparator: DEFAULT_CAMPUS_SETTINGS.titleSeparator,
        siteLogo: DEFAULT_CAMPUS_SETTINGS.siteLogo,
        faviconUrl: DEFAULT_CAMPUS_SETTINGS.faviconUrl,
        campusLocation: DEFAULT_CAMPUS_SETTINGS.campusLocation,
        supportEmail: DEFAULT_CAMPUS_SETTINGS.supportEmail,
        deskPhone: DEFAULT_CAMPUS_SETTINGS.deskPhone,
        storageDriver: DEFAULT_CAMPUS_SETTINGS.storageDriver,
        storageBucket: DEFAULT_CAMPUS_SETTINGS.storageBucket,
        r2AccountId: DEFAULT_CAMPUS_SETTINGS.r2AccountId,
        r2AccessKeyId: DEFAULT_CAMPUS_SETTINGS.r2AccessKeyId,
        r2SecretAccessKey: DEFAULT_CAMPUS_SETTINGS.r2SecretAccessKey,
        r2CustomDomain: DEFAULT_CAMPUS_SETTINGS.r2CustomDomain,
        publicEdgeUrl: DEFAULT_CAMPUS_SETTINGS.publicEdgeUrl,
        cfZoneId: DEFAULT_CAMPUS_SETTINGS.cfZoneId,
        cfApiToken: DEFAULT_CAMPUS_SETTINGS.cfApiToken,
        standardFee: DEFAULT_CAMPUS_SETTINGS.standardFee,
        launchOfferFee: DEFAULT_CAMPUS_SETTINGS.launchOfferFee,
        depositAmount: DEFAULT_CAMPUS_SETTINGS.depositAmount,
        uiuxAddonFee: DEFAULT_CAMPUS_SETTINGS.uiuxAddonFee,
        maxMilestoneCredits: DEFAULT_CAMPUS_SETTINGS.maxMilestoneCredits,
        mandatoryVerification: DEFAULT_CAMPUS_SETTINGS.mandatoryVerification,
        bcryptHashingEnabled: DEFAULT_CAMPUS_SETTINGS.bcryptHashingEnabled,
        jwtSessionsEnabled: DEFAULT_CAMPUS_SETTINGS.jwtSessionsEnabled,
        webhookUrl: DEFAULT_CAMPUS_SETTINGS.webhookUrl,
        webhookSecret: DEFAULT_CAMPUS_SETTINGS.webhookSecret,
        webhookEvents: DEFAULT_CAMPUS_SETTINGS.webhookEvents,
        webhookEnabled: DEFAULT_CAMPUS_SETTINGS.webhookEnabled,
        chatWebhookUrl: DEFAULT_CAMPUS_SETTINGS.chatWebhookUrl,
        chatWebhookSecret: DEFAULT_CAMPUS_SETTINGS.chatWebhookSecret,
        chatAssistantName: DEFAULT_CAMPUS_SETTINGS.chatAssistantName,
        chatSubtitle: DEFAULT_CAMPUS_SETTINGS.chatSubtitle,
        chatGreeting: DEFAULT_CAMPUS_SETTINGS.chatGreeting,
        chatQuickPills: DEFAULT_CAMPUS_SETTINGS.chatQuickPills,
        chatPredictiveActions: DEFAULT_CAMPUS_SETTINGS.chatPredictiveActions,
        chatEnabled: DEFAULT_CAMPUS_SETTINGS.chatEnabled,
        emailDriver: DEFAULT_CAMPUS_SETTINGS.emailDriver,
        emailWebhookUrl: DEFAULT_CAMPUS_SETTINGS.emailWebhookUrl,
        emailWebhookSecret: DEFAULT_CAMPUS_SETTINGS.emailWebhookSecret,
        smtpHost: DEFAULT_CAMPUS_SETTINGS.smtpHost,
        smtpPort: DEFAULT_CAMPUS_SETTINGS.smtpPort,
        smtpUser: DEFAULT_CAMPUS_SETTINGS.smtpUser,
        smtpPassword: DEFAULT_CAMPUS_SETTINGS.smtpPassword,
        smtpFromName: DEFAULT_CAMPUS_SETTINGS.smtpFromName,
        smtpFromEmail: DEFAULT_CAMPUS_SETTINGS.smtpFromEmail,
        smtpSecure: DEFAULT_CAMPUS_SETTINGS.smtpSecure,
      })
      .returning()

    if (inserted) {
      inMemorySettings = {
        ...DEFAULT_CAMPUS_SETTINGS,
        id: inserted.id,
        updatedAt: inserted.updatedAt
          ? new Date(inserted.updatedAt).toISOString()
          : new Date().toISOString(),
      }
      return inMemorySettings
    }
  } catch (err) {
    console.warn('[fetchInternalCampusSettings] Database fetch failed, falling back to memory state:', err)
  }

  return inMemorySettings
}
