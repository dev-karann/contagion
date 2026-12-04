'use client'

import { DynamicVariableItem, DynamicVariableCategory } from '@/components/admin/email/DynamicVariablesModal'

export type CommunicationChannel = 'email' | 'whatsapp'
export type CommunicationRecipient = 'candidate' | 'admin'

export interface UniversalCommunicationData {
  // Candidate Email
  sendToCandidate: boolean
  candidateSubject: string
  candidateHtml: string
  candidateRecipientEmail?: string
  candidateRecipientName?: string

  // Admissions Desk Email
  sendToAdmin: boolean
  adminSubject: string
  adminHtml: string
  adminRecipients?: string

  // Candidate WhatsApp
  sendWhatsappCandidate: boolean
  candidateWhatsappMessage: string
  candidateWhatsappImageUrl?: string
  candidateWhatsappPhone?: string

  // Admissions Desk WhatsApp
  sendWhatsappAdmin: boolean
  adminWhatsappMessage: string
  adminWhatsappImageUrl?: string
  adminWhatsappPhone?: string
}

export interface UniversalCommunicationStudioProps {
  /** Current state of all 4 communication channels */
  data: UniversalCommunicationData
  /** Update handler for modified fields */
  onChange: (updates: Partial<UniversalCommunicationData>) => void

  /** Dynamic variables catalog items for the variables modal */
  variables: DynamicVariableItem[]
  /** Variable categories for tab filtering */
  variableCategories?: DynamicVariableCategory[]
  /** Trigger or form key for context-specific variable validation */
  triggerKey?: string
  /** Allowed custom variable tags (e.g. from form fields) */
  allowedCustomTags?: string[]

  /** Optional sample overrides for live preview interpolation */
  sampleOverrides?: Record<string, string>
  /** Folder slug for media asset uploads (default: 'email-assets') */
  folderSlug?: string

  /** Default recipient email for candidate preview envelope */
  defaultCandidateEmail?: string
  /** Default recipient name for candidate preview envelope */
  defaultCandidateName?: string

  /** Master switch state for WhatsApp admin alerts from campus settings */
  whatsappAdminAlertsEnabled?: boolean
  /** Default admissions desk phone */
  defaultAdminPhone?: string
  /** Default admissions support email */
  defaultAdminEmail?: string

  /** Toast notification callback */
  onNotify?: (type: 'success' | 'error' | 'info', message: string) => void

  /** Additional actions rendered at top right (e.g. Save as Template) */
  topRightActions?: React.ReactNode

  /** Optional trigger timing label/description for top-right info card (matches Journey Triggers) */
  eventTimingDescription?: string

  /** Optional template selector or context control rendered in top row */
  templateSelector?: React.ReactNode

  /** Layout mode: 'stacked' (default) or 'two_column' (desktop sidebar on left, editor on right) */
  layout?: 'stacked' | 'two_column'

  /** Optional extra CSS classes */
  className?: string
}
