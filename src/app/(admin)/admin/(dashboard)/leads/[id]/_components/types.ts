import {
  FormConfigItem,
  FormFieldItem,
  FormFieldType,
  FormFieldWidth,
  ConditionOperator,
  FormSubmitConfig,
  FormSubmitActionType,
} from '../../_components/types'
import { FormSubmissionItem } from '@/app/(admin)/admin/_actions/leadActions'
import { CampusSettingsData } from '@/app/(admin)/_actions/settingsActions'
import { AdminUserOption } from '@/components/admin/StaffRecipientSelector'

export interface FormDetailClientProps {
  initialForm: FormConfigItem
  submissions: FormSubmissionItem[]
  isNew?: boolean
  defaultSupportEmail?: string
  adminUsersList?: AdminUserOption[]
  campusSettings?: CampusSettingsData | null
  livePreviewOverrides?: Record<string, string>
}

export type FormDetailTab = 'schema' | 'emails' | 'notifications' | 'communications' | 'integrations'

export interface FieldChoicesEditorProps {
  type: 'select' | 'combobox' | 'radio'
  options?: string[]
  onChange: (options: string[]) => void
}

export type {
  FormConfigItem,
  FormFieldItem,
  FormFieldType,
  FormFieldWidth,
  ConditionOperator,
  FormSubmitConfig,
  FormSubmitActionType,
  FormSubmissionItem,
  CampusSettingsData,
  AdminUserOption,
}
