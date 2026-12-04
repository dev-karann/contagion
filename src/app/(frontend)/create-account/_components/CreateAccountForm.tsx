'use client'

import React from 'react'
import DynamicForm from '@/components/ui/form/DynamicForm'
import { CampusSettingsData } from '@/app/(admin)/_actions/settingsActions'

interface CreateAccountFormProps {
  settings?: Partial<CampusSettingsData> | null
}

export const CreateAccountForm: React.FC<CreateAccountFormProps> = ({ settings }) => {
  return (
    <div className="w-full">
      <DynamicForm
        slug="create_account"
        topBadgeLabel="Request access · free"
        initialSettings={settings}
      />
    </div>
  )
}

export default CreateAccountForm
