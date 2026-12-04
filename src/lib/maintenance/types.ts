export type MaintenancePosition = 'top' | 'bottom' | 'page'

export interface MaintenanceSettingsData {
  id: number
  isEnabled: boolean
  position: MaintenancePosition
  headline: string
  htmlContent: string
  customCss?: string
  allowAdminBypass: boolean
  dismissable: boolean
  isSticky?: boolean
  hideChromeOnPage: boolean
  statusCode: number
  updatedAt?: string
}

export interface MaintenancePreset {
  id: string
  name: string
  description: string
  position: MaintenancePosition
  htmlContent: string
  customCss?: string
  badge: string
}
