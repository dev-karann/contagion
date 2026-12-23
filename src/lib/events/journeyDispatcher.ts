import type { TriggerConditionRule } from '@/db/schema'

export type StudentJourneyEvent = string

export interface DispatchEventParams {
  event: StudentJourneyEvent
  studentId: number
  metadata?: Record<string, unknown>
}

export function evaluateConditionRules(
  _rules: TriggerConditionRule[] | null | undefined,
  _context: Record<string, unknown>
): boolean {
  return true
}

export function matchesCronSchedule(_cronStr?: string | null): boolean {
  return false
}

export async function dispatchStudentJourneyEvent(_params: DispatchEventParams): Promise<void> {
  // No-op in standard Contagion CMS (admissions pipeline removed)
}

export async function checkAndDispatchJourneyReminders(_options?: {
  forceAllCronTimes?: boolean
}): Promise<{ checkedCount: number; dispatchedEvents: string[] }> {
  return { checkedCount: 0, dispatchedEvents: [] }
}

export async function getStudentUnreadNotifications(_studentId: number): Promise<{
  unreadCount: number
  notifications: Array<{ title: string; message: string }>
}> {
  return { unreadCount: 0, notifications: [] }
}

export async function markStudentNotificationsAsRead(_studentId: number): Promise<boolean> {
  return true
}

export async function dispatchDocumentJourneyEvent(_params: {
  event?: string
  recipientEmail: string
  recipientName?: string
  documentTitle?: string
  downloadUrl?: string
  viewUrl?: string
  token?: string
  [key: string]: unknown
}): Promise<void> {
  // Document notifications are handled directly by formNotificationDispatcher
}
