import React from 'react'
import { getCookieSettingsAction } from '@/app/(admin)/_actions/cookieActions'
import { CookieManagerClient } from './_components/CookieManagerClient'

export const metadata = {
  title: 'Cookie Consent & Privacy Manager | Studio Incubator Admin',
  description:
    'Configure visitor cookie consent banners, category preferences, live preview placement, and GTM dataLayer integration.',
}

export default async function CookieConsentAdminPage() {
  const settings = await getCookieSettingsAction()

  return <CookieManagerClient initialSettings={settings} />
}
