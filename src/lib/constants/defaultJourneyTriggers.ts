export interface DefaultJourneyTriggerSeed {
  triggerKey: string
  name: string
  category: 'instant' | 'scheduled'
  description: string
  subject: string
  htmlContent: string
  sendToCandidate: boolean
  sendToAdmin: boolean
  sendWhatsappCandidate?: boolean
  sendWhatsappAdmin?: boolean
  whatsappContent?: string
  adminSubject?: string
  adminHtmlContent?: string
  adminWhatsappContent?: string
  delayHours: number | null
  cronExpression: string | null
}

export function buildDefaultAdminAlertSubject(triggerName: string): string {
  return `[Admin Alert] ${triggerName}`
}

export function buildDefaultAdminAlertHtml(triggerName: string, description?: string): string {
  return `<p><strong>Trigger:</strong> ${triggerName}</p>${description ? `<p>${description}</p>` : ''}`
}

export function buildDefaultAdminAlertWhatsApp(triggerName: string): string {
  return `[Admin Alert] ${triggerName}`
}

export const DEFAULT_JOURNEY_TRIGGERS: DefaultJourneyTriggerSeed[] = []
