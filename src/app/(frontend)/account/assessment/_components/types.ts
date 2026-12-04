import type { Question } from './adaptiveRouting'
import type { VideoRecordedData } from './VideoRecorder'
import type { AssessmentProgressState } from '../_actions/assessmentActions'

export interface AssessmentStudent {
  id: number
  name: string
  email: string
  phone: string | null
  background: string | null
  speakingTaskUrl?: string | null
  speakingTaskStatus?: string | null
  speakingTaskNotes?: string | null
}

export interface VideoSettingsConfig {
  sessionLimitMinutes?: number
  minDurationSeconds?: number
  maxDurationSeconds?: number
}

export type AssessmentPhaseId = 'background' | 'scenarios' | 'tasks' | 'review'

export interface AssessmentPhaseInfo {
  id: AssessmentPhaseId
  title: string
  label: string
  stepRange: string
  status: 'done' | 'current' | 'upcoming'
}

export type ScreenState =
  | { kind: 'open'; def: { title: string; sub: string; keys: string[] } }
  | { kind: 'scored'; q: Question; n: number; of: number }
  | { kind: 'review' }
