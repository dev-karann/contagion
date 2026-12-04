import React from 'react'
import type { Metadata } from 'next'
import PagePlaceholder from '@/components/ui/PagePlaceholder'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { formatINR } from '@/lib/utils'

export const metadata: Metadata = {
  title: "Earn credits | Studio Incubator",
  description: "Complete tasks, readiness challenges, and referrals to earn up to ₹30,000 off your launch fee.",
}

export default async function Page() {
  const settings = await getCampusSettingsAction().catch(() => null)
  const standardFee = settings?.standardFee ?? 150000
  const launchOfferFee = settings?.launchOfferFee ?? 130000
  const maxSavings = standardFee - launchOfferFee

  return (
    <PagePlaceholder
      badge="Scholarship"
      title="Earn credits"
      subtitle={`Complete tasks, readiness challenges, and referrals to earn up to ${formatINR(maxSavings)} off your launch fee.`}
      category="account"
    />
  )
}
