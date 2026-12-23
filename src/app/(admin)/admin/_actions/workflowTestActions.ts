'use server'

export interface TestStudentDossier {
  id: number
  name: string
  email: string
  phone: string
  status: string
  cohort: string
  creditsEarned: number
  isVerified: boolean
  gatesProgress: Record<string, boolean>
  creditEvents: Record<string, unknown>
  checklist: Record<string, boolean>
  cardsRead: string[]
  [key: string]: unknown
}

export interface TriggerExecutionResult {
  success: boolean
  triggerKey: string
  recipientEmail: string
  subject: string
  deliveryMessage: string
  timestamp: string
  error?: string
}

export async function getTestCandidateAction(_email?: string): Promise<TestStudentDossier | null> {
  return null
}

export async function createOrResetTestCandidateAction(
  _email?: string,
  _name?: string
): Promise<{ success: boolean; candidate?: TestStudentDossier; error?: string }> {
  return { success: false, error: 'Admissions sandbox is disabled in Contagion CMS.' }
}

export async function setTestCandidatePresetStateAction(
  _studentId: number,
  _presetKey: string
): Promise<{ success: boolean; candidate?: TestStudentDossier; error?: string }> {
  return { success: false, error: 'Admissions sandbox is disabled in Contagion CMS.' }
}

export async function fireJourneyTriggerTestAction(params: {
  studentId?: number
  triggerKey: string
  customRecipientEmail?: string
}): Promise<TriggerExecutionResult> {
  return {
    success: false,
    triggerKey: params.triggerKey,
    recipientEmail: params.customRecipientEmail || '',
    subject: '',
    deliveryMessage: 'Admissions sandbox is disabled in Contagion CMS.',
    timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    error: 'Admissions sandbox is disabled in Contagion CMS.',
  }
}

export async function listExistingApplicantsAction(): Promise<Array<{ id: number; name: string; email: string; status: string }>> {
  return []
}

export async function toggleCandidateCardAction(
  _studentId: number,
  _cardId: string
): Promise<{ success: boolean; candidate?: TestStudentDossier; error?: string }> {
  return { success: false, error: 'Admissions sandbox is disabled in Contagion CMS.' }
}

export async function setCandidateCardsAction(
  _studentId: number,
  _cardIds: string[]
): Promise<{ success: boolean; candidate?: TestStudentDossier; error?: string }> {
  return { success: false, error: 'Admissions sandbox is disabled in Contagion CMS.' }
}
