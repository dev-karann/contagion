import { CampusSettingsData } from '@/app/(admin)/_actions/settingsActions'
import { JourneyStepCopyItem } from '@/lib/constants/defaultJourneySteps'

export type AcademicControlsTabKey = 'process_controls' | 'journey_copy'

export interface ProcessControlsFormData {
  // Video Interview & Retake Limits
  assessmentVideoSessionLimitMinutes: number
  assessmentVideoMinDurationSeconds: number
  assessmentVideoMaxDurationSeconds: number

  // Tuition & Milestone Financial Baseline Defaults
  standardFee: number
  launchOfferFee: number
  depositAmount: number
  maxMilestoneCredits: number
  uiuxAddonFee: number

  // Verification & Gating Policies
  mandatoryVerification: boolean
}

export interface AcademicControlsClientProps {
  initialSettings: CampusSettingsData | null
  initialTab?: AcademicControlsTabKey
}
