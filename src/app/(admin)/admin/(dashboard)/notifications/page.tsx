import React from 'react'
import { getAdminNotificationsAction } from '@/app/(admin)/admin/_actions/notificationActions'
import { NotificationsHubClient } from './_components/NotificationsHubClient'

export const dynamic = 'force-dynamic'

export default async function AdminNotificationsPage() {
  const { notifications, unreadCount } = await getAdminNotificationsAction()

  return (
    <NotificationsHubClient
      initialNotifications={notifications}
      initialUnreadCount={unreadCount}
    />
  )
}
