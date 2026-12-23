import { CampusSettingsData } from '@/app/(admin)/_actions/settingsActions'
import type { PaymentGateway } from '@/db/schema'

export type SettingsTab = 'general' | 'storage' | 'chat' | 'webhooks' | 'smtp' | 'whatsapp' | 'security'

export interface CampusSettingsFormData {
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
  assessmentVideoSessionLimitMinutes: number
  assessmentVideoMinDurationSeconds: number
  assessmentVideoMaxDurationSeconds: number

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

  // SMTP & Email Dispatch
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
  whatsappWebhookUrl: string
  whatsappAuthType: string
  whatsappUsername: string
  whatsappPassword?: string
  whatsappEnabled: boolean
  whatsappAdminAlertsEnabled: boolean
  whatsappAdminAlertPhone: string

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
  paymentGateways: PaymentGateway[]
}

export interface CampusSettingsClientProps {
  initialSettings: CampusSettingsData
}
