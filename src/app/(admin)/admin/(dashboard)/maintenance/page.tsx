import React from 'react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getAdminSession } from '@/lib/adminAuth'
import { getMaintenanceSettingsAction } from '@/app/(admin)/_actions/maintenanceActions'
import { MaintenanceClient } from './_components/MaintenanceClient'

export const metadata: Metadata = {
  title: 'Coming Soon & Maintenance Mode | Studio Incubator Admin',
  description: 'Manage site-wide coming soon screens, maintenance takeovers, and adaptive-height announcement banners.',
}

export default async function MaintenancePage() {
  const session = await getAdminSession()
  if (!session) {
    redirect('/admin/login')
  }

  const res = await getMaintenanceSettingsAction()

  return <MaintenanceClient initialData={res.data} />
}
