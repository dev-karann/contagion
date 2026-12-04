import React from 'react'
import { getAdminUsersAction } from '@/app/(admin)/admin/_actions/userActions'
import { getAdminSession } from '@/lib/adminAuth'
import { UserManagerClient } from './_components/UserManagerClient'

export const dynamic = 'force-dynamic'

export default async function AdminUsersPage() {
  const session = await getAdminSession()
  const users = await getAdminUsersAction()

  return (
    <UserManagerClient
      initialUsers={users}
      currentAdminEmail={session?.email || ''}
    />
  )
}
